import { useRef, useState } from "react";
import FormInput from "../FormInput";
import PrimaryButton from "../PrimaryButton";
import SelectInput from "../SelectInput";
import OptionsStep from "../join/OptionsStep";
import { MEMBER_TYPES, MENTOR_OPTIONS } from "../../data/joinOptions";
import { saveProfile } from "../../auth/memberData";
import { validateConsent } from "../../utils/validateJoinStep";

// Shown on the dashboard when the account has no member details, which the join form normally sends.
export default function FinishProfile({ onSaved }) {
    const [formData, setFormData] = useState({
        memberType: "",
        organization: "",
        wantsMentor: false,
        options: [],
        consent: false,
        listing: false,
    });
    const formRef = useRef(null);
    const [error, setError] = useState("");
    const [badField, setBadField] = useState(""); // the field the error is about
    const [submitting, setSubmitting] = useState(false);

    function updateField(name, value) {
        setFormData((current) => ({ ...current, [name]: value }));
        if (name === badField) {
            setBadField("");
            setError("");
        }
    }

    function toggleOption(option) {
        setFormData((current) => ({
            ...current,
            options: current.options.includes(option)
                ? current.options.filter((item) => item !== option)
                : [...current.options, option],
        }));
    }

    function changeWantsMentor(wantsMentor) {
        // Hiding the mentee list also clears what was picked in it (the options shared with the mentor list stay).
        setFormData((current) => ({
            ...current,
            wantsMentor,
            options: wantsMentor
                ? current.options
                : current.options.filter((option) => MENTOR_OPTIONS.includes(option)),
        }));
    }

    // Returns [field, message] for the first thing to fix, or null when it is fine.
    function validate() {
        const organization = formData.organization.trim();
        if (!formData.memberType) return ["memberType", "Please select what type of member you are."];
        if (!organization) return ["organization", "Please enter your school, employer or organization."];
        if (organization.length > 150) return ["organization", "Organization must be 150 characters or fewer."];
        const consentMessage = validateConsent(formData);
        return consentMessage ? ["consent", consentMessage] : null;
    }

    const fieldProps = (name) => ({
        required: true,
        "aria-invalid": badField === name ? true : undefined,
        "aria-describedby": badField === name ? "finish-profile-error" : undefined,
    });

    async function handleSubmit(event) {
        event.preventDefault();

        const problem = validate();
        if (problem) {
            const [field, message] = problem;
            setBadField(field);
            setError(message);
            formRef.current.elements[field].focus();
            return;
        }

        setBadField("");
        setError("");
        setSubmitting(true);
        try {
            await saveProfile(formData);
            await onSaved();
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setSubmitting(false);
        }
    }

    return(
        <section className="mb-8 rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-5">
            <h2 className="mb-1.5 text-[18px] font-normal font-[Georgia] text-[#14213D]">
                Finish your profile
            </h2>
            <p className="mb-5 max-w-xl text-sm text-[#5A6072]">
                Your account is ready, but it has no member details yet. Fill them in below. Your member type, organization and permission to be contacted are required.
            </p>

            <form ref={formRef} onSubmit={handleSubmit} className="max-w-xl" noValidate>
                <div className="mb-8 flex flex-col gap-4.5">
                    <SelectInput
                        label="I am a"
                        name="memberType"
                        value={formData.memberType}
                        onChange={(event) => updateField("memberType", event.target.value)}
                        options={MEMBER_TYPES}
                        {...fieldProps("memberType")}
                    />
                    <FormInput
                        label="Employer, school or organization"
                        name="organization"
                        value={formData.organization}
                        onChange={(event) => updateField("organization", event.target.value)}
                        autoComplete="organization"
                        {...fieldProps("organization")}
                    />
                </div>

                <OptionsStep
                    formData={formData}
                    onToggleOption={toggleOption}
                    onFieldChange={updateField}
                    onWantsMentorChange={changeWantsMentor}
                    consentProps={fieldProps("consent")}
                />

                {error && (
                    <p id="finish-profile-error" role="alert" className="mt-4 text-sm text-[#b3261e]">{error}</p>
                )}

                <PrimaryButton type="submit" disabled={submitting} className="mt-6">
                    {submitting ? "Saving..." : "Save my details"}
                </PrimaryButton>
            </form>
        </section>
    );
}
