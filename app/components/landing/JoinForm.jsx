import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { saveJoinChoices } from "../../auth/memberData";
import { signUp } from "../../auth/session";
import { MENTOR_OPTIONS } from "../../data/joinOptions";
import { validateConsent, validateDetails } from "../../utils/validateJoinStep";
import { ConfirmStep, DetailsStep, OptionsStep, TierStep } from "./JoinSteps";

const STEPS = ["Tier", "Details", "Options", "Confirm"];

const initialFormData = {
    tier: "",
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

// Each tier has different options, so changing it starts the options over.
const withTier = (formData, tier) =>
    formData.tier === tier ? formData : { ...formData, tier, options: [], wantsMentor: false, listing: false };

// onJoined receives { firstName, email, tier } once the account and the membership are saved.
export default function JoinForm({ onJoined }) {
    const navigate = useNavigate();
    const location = useLocation();
    const formRef = useRef(null);
    const [stepIndex, setStepIndex] = useState(0);
    const [formData, setFormData] = useState(initialFormData);
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const step = STEPS[stepIndex];
    const isStudent = formData.tier === "Student";

    // A tier button in the membership section links here with its tier. Going back to the first step means
    // the details are checked again, because a student needs a school email.
    useEffect(() => {
        const tier = location.state?.tier;
        if (!tier) return;
        setFormData((current) => withTier(current, tier));
        setStepIndex(0);
        setError("");
    }, [location.key, location.state]);

    function updateField(name, value) {
        setFormData((current) => ({ ...current, [name]: value }));
        setFieldErrors((current) => ({ ...current, [name]: "" }));
        setError("");
    }

    function selectTier(tier) {
        setFormData((current) => withTier(current, tier));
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
        if (step === "Tier" && !formData.tier) {
            setError("Choose a membership tier to continue.");
            return false;
        }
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

        // The account exists and is signed in now. If saving the tier and details fails, still open the
        // dashboard and say so there, because submitting the form again would only hit "email already exists".
        try {
            await saveJoinChoices(formData);
        } catch (saveError) {
            navigate("/dashboard", { state: { joinError: saveError.message } });
            return;
        }
        scrollToCard();
        onJoined({ firstName: formData.firstName.trim(), email: formData.email.trim(), tier: formData.tier });
    }

    function handleSubmit(event) {
        event.preventDefault();
        if (submitting || !checkStep()) return;
        if (step === "Confirm") register();
        else goToStep(stepIndex + 1);
    }

    let nextLabel = "Continue";
    if (step === "Confirm") nextLabel = isStudent ? "Complete registration" : "Submit registration";
    if (submitting) nextLabel = "Submitting...";

    return(
        <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <ol className="stepper">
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

            {step === "Tier" && <TierStep tier={formData.tier} onSelect={selectTier} error={error}/>}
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
