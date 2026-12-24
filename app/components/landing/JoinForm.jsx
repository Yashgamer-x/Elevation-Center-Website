import { useEffect, useRef, useState } from "react";
import { signUp } from "../../auth/memberData";
import { MENTOR_OPTIONS } from "../../data/joinOptions";
import { validateConsent, validateDetails } from "../../utils/validateJoinStep";
import { ConfirmStep, DetailsStep, OptionsStep } from "./JoinSteps";

const STEPS = ["Details", "Options", "Confirm"];

const initialFormData = {
    firstName: "",
    lastName: "",
    email: "",
    memberType: "",
    organization: "",
    password: "",
    wantsMentor: false,
    options: [],
    consent: false,
    listing: false,
};

// The same form for everyone. The membership is chosen on the dashboard, once the account is confirmed.
// onJoined receives { firstName, email } once everything is saved and the verification email is on its way.
export default function JoinForm({ onJoined }) {
    const formRef = useRef(null);
    const [stepIndex, setStepIndex] = useState(0);
    const [formData, setFormData] = useState(initialFormData);
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const step = STEPS[stepIndex];

    // Each step replaces the one before it, so continue at its heading. Not on the first load.
    const shownStep = useRef(0);
    useEffect(() => {
        if (shownStep.current !== stepIndex) formRef.current.querySelector("h3").focus({ preventScroll: true });
        shownStep.current = stepIndex;
    }, [stepIndex]);

    function updateField(name, value) {
        setFormData((current) => ({ ...current, [name]: value }));
        setFieldErrors((current) => ({ ...current, [name]: "" }));
        setError("");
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

    const scrollToCard = () => formRef.current?.closest(".card")?.scrollIntoView();

    function goToStep(index) {
        setError("");
        setStepIndex(index);
        scrollToCard();
    }

    // Shows what is wrong with the current step. Returns true when there is nothing to fix.
    function checkStep() {
        if (step === "Details") {
            const errors = validateDetails(formData);
            setFieldErrors(errors);
            const [firstBad] = Object.keys(errors);
            if (firstBad) formRef.current?.elements[firstBad]?.focus();
            return !firstBad;
        }
        if (step === "Options") {
            const message = validateConsent(formData);
            setError(message);
            if (message) formRef.current?.elements.consent.focus();
            return !message;
        }
        return true;
    }

    async function register() {
        setError("");
        setSubmitting(true);

        try {
            await signUp(formData);
        } catch (apiError) {
            setError(apiError.message);
            setSubmitting(false);
            return;
        }
        scrollToCard();
        onJoined({ firstName: formData.firstName.trim(), email: formData.email.trim() });
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (submitting || !checkStep()) return;
        if (step === "Confirm") register();
        else goToStep(stepIndex + 1);
    }

    let nextLabel = "Continue";
    if (step === "Confirm") nextLabel = "Create my account";
    if (submitting) nextLabel = "Creating your account...";

    return(
        <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <ol className="stepper" aria-label="Steps">
                {STEPS.map((name, index) => (
                    <li
                        key={name}
                        className={index < stepIndex ? "done" : (index === stepIndex ? "on" : "")}
                        aria-current={index === stepIndex ? "step" : undefined}
                    >
                        {name}
                    </li>
                ))}
            </ol>

            {step === "Details" && (
                <DetailsStep
                    formData={formData}
                    errors={fieldErrors}
                    onChange={(event) => updateField(event.target.name, event.target.value)}
                />
            )}
            {step === "Options" && (
                <OptionsStep
                    formData={formData}
                    error={error}
                    onToggleOption={toggleOption}
                    onWantsMentorChange={changeWantsMentor}
                    onFieldChange={updateField}
                />
            )}
            {step === "Confirm" && (
                <>
                    <ConfirmStep formData={formData}/>
                    {error && <p className="alert" role="alert">{error}</p>}
                </>
            )}

            <div className="nav">
                {stepIndex > 0 && (
                    <button
                        type="button"
                        className="btn ol"
                        onClick={() => goToStep(stepIndex - 1)}
                        disabled={submitting}
                    >
                        Back
                    </button>
                )}
                <button type="submit" className="btn cu" disabled={submitting}>{nextLabel}</button>
            </div>
        </form>
    );
}
