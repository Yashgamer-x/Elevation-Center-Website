import { useRef, useState } from "react";
import { Link } from "react-router";
import FormInput from "../FormInput";
import PrimaryButton from "../PrimaryButton";
import SelectInput from "../SelectInput";
import { EMPTY_EVENT, EVENT_FORMATS, suggestedDates, toEventForm, toEventRequest, validateEvent } from "../../utils/eventForm";

const LAST_TIME = "2999-12-31T23:59";

// Pass the saved event to change it, or none for a new one. onSave gets the event as the API takes it. When it throws,
// its message is shown and the form stays as it was.
export default function EventForm({ event: savedEvent, onSave, submitLabel }) {
    const formRef = useRef(null);
    const [form, setForm] = useState(() => (savedEvent ? toEventForm(savedEvent) : EMPTY_EVENT));
    // The registration dates follow the format and start date until the admin types their own.
    // A saved event has its own already.
    const [ownDates, setOwnDates] = useState(() => (
        savedEvent ? { registrationOpensAt: true, plusRegistrationOpensAt: true } : {}
    ));
    const [errors, setErrors] = useState({});
    const [saveError, setSaveError] = useState("");
    const [saving, setSaving] = useState(false);

    function onInputChange({ target: { name, value } }) {
        const next = { ...form, [name]: value };
        const own = name in suggestedDates(next) ? { ...ownDates, [name]: true } : ownDates;
        if (name === "format" || name === "startsAt") {
            for (const [field, date] of Object.entries(suggestedDates(next))) {
                if (!own[field]) next[field] = date;
            }
        }
        setOwnDates(own);
        setForm(next);
        setErrors({ ...errors, [name]: undefined });
        setSaveError("");
    }

    async function handleSubmit(event) {
        event.preventDefault();
        const found = validateEvent(form);
        setErrors(found);
        setSaveError("");
        const firstBad = Object.keys(EMPTY_EVENT).find((name) => found[name]);
        if (firstBad) {
            formRef.current.elements[firstBad].focus();
            return;
        }

        setSaving(true);
        try {
            await onSave(toEventRequest(form));
        } catch (apiError) {
            setSaveError(apiError.message);
            setSaving(false);
        }
    }

    const field = (name) => ({ name, value: form[name], onChange: onInputChange, error: errors[name], required: true });

    return(
        <form
            ref={formRef}
            onSubmit={handleSubmit}
            noValidate
            className="flex max-w-2xl flex-col gap-5 rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-6"
        >
            <p className="text-sm text-[#5A6072]">All fields are required unless they say optional.</p>
            <FormInput label="Title" {...field("title")}/>
            <SelectInput label="Format" options={Object.keys(EVENT_FORMATS)} {...field("format")}/>
            <FormInput label="Description" multiline {...field("description")}/>
            <FormInput label="Host" hint="Who hosts it, for example the manufacturer." {...field("host")}/>
            <FormInput label="Location" {...field("location")}/>
            <div className="grid gap-5 sm:grid-cols-2">
                <FormInput label="Starts" type="datetime-local" max={LAST_TIME} hint="Connecticut time." {...field("startsAt")}/>
                <FormInput label="Capacity" type="number" min="1" max="10000" hint="How many members can register." {...field("capacity")}/>
                <FormInput
                    label="Registration opens to all members"
                    type="datetime-local"
                    max={LAST_TIME}
                    hint="Connecticut time. We suggest 6 weeks before, or today if that has passed."
                    {...field("registrationOpensAt")}
                />
                <FormInput
                    label="Early registration for Ambassador Plus"
                    type="datetime-local"
                    max={LAST_TIME}
                    hint="Optional, Connecticut time. Suggested for plant experiences. Leave it empty for none."
                    {...field("plusRegistrationOpensAt")}
                    required={false}
                />
            </div>
            <p className="text-sm text-[#5A6072]">
                Only members with an active Ambassador or Ambassador Plus membership can register.
            </p>

            {saveError && <p role="alert" className="text-sm text-[#b3261e]">{saveError}</p>}

            <div className="flex flex-wrap items-center gap-5">
                <PrimaryButton type="submit" disabled={saving}>{saving ? "Saving..." : submitLabel}</PrimaryButton>
                <Link to="/admin/events" className="text-sm font-semibold text-[#2B3F66] hover:underline">Back to events</Link>
            </div>
        </form>
    );
}
