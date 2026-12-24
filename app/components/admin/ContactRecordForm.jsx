import { useRef, useState } from "react";
import FormInput from "../FormInput";
import PrimaryButton from "../PrimaryButton";
import SelectInput from "../SelectInput";
import { recordContact } from "../../auth/adminApi";
import { CONTACT_METHODS, connecticutToday, validateContactRecord } from "../../utils/contactRecords";

// Writes down that the team contacted a member. It sends nothing. onSaved runs once it is saved.
export default function ContactRecordForm({ userId, onSaved, onCancel, autoFocus = false }) {
    const formRef = useRef(null);
    const [form, setForm] = useState(() => ({ contactedOn: connecticutToday(), method: "", note: "" }));
    const [errors, setErrors] = useState({});
    const [saveError, setSaveError] = useState("");
    const [saving, setSaving] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        const found = validateContactRecord(form);
        setErrors(found);
        setSaveError("");
        const firstBad = Object.keys(form).find((name) => found[name]);
        if (firstBad) {
            formRef.current.elements[firstBad].focus();
            return;
        }

        setSaving(true);
        try {
            await recordContact(userId, { ...form, method: CONTACT_METHODS[form.method], note: form.note.trim() || null });
        } catch (apiError) {
            setSaveError(apiError.message);
            setSaving(false);
            return;
        }
        onSaved();
    }

    const field = (name) => ({
        name,
        value: form[name],
        error: errors[name],
        onChange: ({ target }) => {
            setForm({ ...form, [name]: target.value });
            setErrors({ ...errors, [name]: undefined });
        },
    });

    return(
        <form ref={formRef} onSubmit={handleSubmit} noValidate className="flex max-w-xl flex-col gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <FormInput label="Date" type="date" max={connecticutToday()} autoFocus={autoFocus} required {...field("contactedOn")}/>
                <SelectInput label="How" options={Object.keys(CONTACT_METHODS)} required {...field("method")}/>
            </div>
            <FormInput label="Note" multiline rows={3} hint="Optional. Only admins see it." {...field("note")}/>
            {saveError && <p role="alert" className="text-sm text-[#b3261e]">{saveError}</p>}
            <div className="flex flex-wrap items-center gap-5">
                <PrimaryButton type="submit" disabled={saving}>{saving ? "Saving..." : "Save"}</PrimaryButton>
                <button type="button" onClick={onCancel} disabled={saving} className="cursor-pointer text-sm font-semibold text-[#2B3F66] hover:underline">
                    Cancel
                </button>
            </div>
        </form>
    );
}
