import { useState } from "react";
import { useNavigate } from "react-router";
import PrimaryButton from "../components/PrimaryButton";
import DetailsStep from "../components/join/DetailsStep";
import OptionsStep from "../components/join/OptionsStep";
import ConfirmStep from "../components/join/ConfirmStep";
import validateJoinStep from "../utils/validateJoinStep";
import { signIn, signUp } from "../auth/session";
import { saveJoinChoices } from "../auth/memberData";
import { MENTOR_OPTIONS } from "../data/joinOptions";

function WelcomeHeading() {
    return(
        <h1 className="text-3xl font-normal text-[#14213D] font-[Georgia] mb-1.5">
            Welcome back
        </h1>
    );
}

function SignInParagraph() {
    return(
        <p className="text-[#5A6072] mb-7">
            Sign in to your Elevation Center account.
        </p>
    );
}

function FormInput({
    label,
    name,
    type = "text",
    value,
    onChange,
    placeholder = "",
    autoComplete,
    required = false,
}) {
    return(
        <div className="flex flex-col gap-1.5">
            <label 
                htmlFor={name}
                className="text-sm font-semibold text-[#1C2333]"
            >
                {label}
            </label>

            <input 
                id={name}
                name={name}
                type={type}
                value={value}
                onChange={onChange}
                placeholder={placeholder}
                autoComplete={autoComplete}
                required={required}
                className="w-full rounded-lg border border-[#E3DDD3] bg-white px-4 py-3 text-[#1C2333] outline-none transition-colors duration-200 focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20"
            />
        </div>
    );
}

function EmailFormInput({
    email, 
    onChange,
    required = false,
}) {
    return(
        <div className="flex flex-col gap-1.5">
            <label 
                htmlFor="email"
                className="text-sm font-semibold text-[#1C2333]"
            >
                Email
            </label>

            <input 
                id="email"
                name="email"
                type="email"
                value={email}
                onChange={onChange}
                placeholder="Enter your email"
                autoComplete="email"
                required={required}
                className="w-full rounded-lg border border-[#E3DDD3] bg-white px-4 py-3 text-[#1C2333] outline-none transition-colors duration-200 focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20"
            />
        </div>
    );
}

function PasswordFormInput({
    password, 
    onChange,
    required=false
}) {
    return(
        <div className="flex flex-col gap-1.5">
            <label 
                htmlFor="password"
                className="text-sm font-semibold text-[#1C2333]"
            >
                Password
            </label>

            <input 
                id="password"
                name="password"
                type="password"
                value={password}
                onChange={onChange}
                placeholder="Enter your password"
                autoComplete="current-password"
                required={required}
                className="w-full rounded-lg border border-[#E3DDD3] bg-white px-4 py-3 text-[#1C2333] outline-none transition-colors duration-200 focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20"
            />
        </div>
    );
}

function JoinElevation({ onJoin }) {
    return(
        <p className="mt-5.5 text-center text-[#5A6072] text-[13px]">
            Not a member yet?{" "}
            <button
                type="button"
                onClick={onJoin}
                className="cursor-pointer text-[#2B3F66] font-semibold decoration-solid hover:underline"
            >
                Join the Elevation Center
            </button>
        </p>
    );
}

function SignIn({ onJoin }) {
    const navigate = useNavigate();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setLoading(true);

        try {
            await signIn(email, password);
            navigate("/dashboard");
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setLoading(false);
        }
    }

    const onEmailChange = (event) => setEmail(event.target.value);
    const onPasswordChange = (event) => setPassword(event.target.value);

    return(
        <section className="w-full max-w-155">
            <WelcomeHeading/>
            <SignInParagraph/>

            <form onSubmit={handleSubmit} className="flex w-full flex-col gap-4.5">
                <EmailFormInput email={email} onChange={onEmailChange} required/>
                <PasswordFormInput password={password} onChange={onPasswordChange} required/>

                {error && (
                    <p role="alert" className="text-sm text-[#b3261e]">{error}</p>
                )}

                <PrimaryButton type="submit" disabled={loading} className="mt-2 w-full">
                    {loading ? "Signing in..." : "Sign in"}
                </PrimaryButton>
            </form>
            <JoinElevation onJoin={onJoin}/>
        </section>
    );
}

function MembershipType({
    title,
    fee,
    description,
    className,
    selectedTitle,
    onClick,
}) {
    return(
        <button className={`text-left border border-solid rounded-lg px-4.5 py-4 
            border-t-[3px] hover:cursor-pointer
            ${
                selectedTitle === title? 
                "border-[#14213D] border-t-[#B87333] bg-[#FCF9F4]": 
                "border-[#C4BAAB] border-t-[#C4BAAB]"
            }
            ${className}`}
            onClick={()=>onClick(title)}
        >
            <div className="text-[#14213D] font-semibold text-[15px]">{title}</div>
            <div className="text-[26px] leading-[1.2] font-normal font-[Georgia,serif] text-[#14213D] my-2.5 mb-0.5">{fee}</div>
            <div className="text-[12.5px] text-[#5A6072]">{description}</div>
        </button>
    );
}

function ChooseMembershipStep({ selectedTitle, onSelect }) {
    const tiers = [
        {
            title: "Ambassador",
            fee: "$50",
            description: "12-month membership"
        },
        {
            title: "Ambassador Plus",
            fee: "$75",
            description: "12-month membership"
        },
        {
            title: "Student",
            fee: "Free",
            description: "School email required"
        }
    ];

    const memberShipTypeSelect = (title) => {
        console.log(`${title} member was selected`)
        onSelect(title)
    };

    return(
        <div>
            <h2 className="mb-1.5 text-[28px] leading-[1.2] font-normal font-[Georgia,'Times_New_Roman',serif] text-[#14213D]">
                Choose your membership
            </h2>
            <p className="mb-12 text-[#5A6072]">
                Select the tier that fits you. Memberships run for 12 months from the date you join.
            </p>
            <div aria-label="Membership tier" className="flex gap-1.5">
                {
                    tiers.map((tier) =>(
                        <MembershipType
                            key={tier.title}
                            title={tier.title} 
                            fee={tier.fee} 
                            description={tier.description}
                            selectedTitle={selectedTitle}
                            onClick={memberShipTypeSelect}
                            className={`flex-1`}
                        />
                    ))
                }
            </div>
        </div>
    );
}

function Stepper({
    steps=[],
    activeStep,
    className=""
}) {
    
    return(
        <ol className={`flex list-none gap-1.5 ${className}`}>
            {
                steps.map((step)=> (
                    <li 
                        key={step}
                        className={`flex-1 text-[12px] font-semibold pt-2 border-t-3 border-solid 
                        ${activeStep === step? "text-[#14213D] border-[#B87333]": "border-[#E3DDD3] text-[#5A6072]"}`}
                    >
                        {step}
                    </li>
                ))
            }
        </ol>
    );
}

const initialFormData = {
    tier: "Student",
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

function Join() {
    const [activeStep, setActiveStep] = useState("Tier");
    const steps = ["Tier", "Details", "Options", "Confirm"];
    const [formData, setFormData] = useState(initialFormData);
    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const navigate = useNavigate();

    const stepIndex = steps.indexOf(activeStep);
    const isLastStep = stepIndex === steps.length - 1;

    function updateField(name, value) {
        setFormData({ ...formData, [name]: value });
    }

    const onInputChange = (event) => updateField(event.target.name, event.target.value);

    function selectTier(tier) {
        if (tier === formData.tier) return;

        // Each tier has different options, so start the options over.
        setFormData({ ...formData, tier, options: [], wantsMentor: false, listing: false });
    }

    function toggleOption(option) {
        const options = formData.options.includes(option)
            ? formData.options.filter((item) => item !== option)
            : [...formData.options, option];

        updateField("options", options);
    }

    function changeWantsMentor(wantsMentor) {
        // Hiding the mentee list also clears what was picked in it
        // (the options shared with the mentor list stay).
        const options = wantsMentor
            ? formData.options
            : formData.options.filter((option) => MENTOR_OPTIONS.includes(option));

        setFormData({ ...formData, wantsMentor, options });
    }

    function goToStep(index) {
        setError("");
        setActiveStep(steps[index]);
    }

    function handleContinue() {
        const message = validateJoinStep(activeStep, formData);

        if (message) {
            setError(message);
            return;
        }
        goToStep(stepIndex + 1);
    }

    async function handleSubmit() {
        setError("");
        setSubmitting(true);

        try {
            await signUp(formData);

            // The account exists and is signed in now. If saving the tier and details fails, still open the
            // dashboard and say so there, because submitting the form again would only hit "email already exists".
            let joinError = "";
            try {
                await saveJoinChoices(formData);
            } catch (saveError) {
                joinError = saveError.message;
            }
            navigate("/dashboard", { state: joinError ? { joinError } : undefined });
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setSubmitting(false);
        }
    }

    let nextLabel = "Continue";
    if (isLastStep) nextLabel = submitting ? "Submitting..." : "Submit registration";

    return(
        <section className="w-full max-w-155">
            <Stepper steps={steps} activeStep={activeStep} className="mb-7.5"/>

            {activeStep === "Tier" && (
                <ChooseMembershipStep selectedTitle={formData.tier} onSelect={selectTier}/>
            )}
            {activeStep === "Details" && (
                <DetailsStep formData={formData} onChange={onInputChange}/>
            )}
            {activeStep === "Options" && (
                <OptionsStep
                    formData={formData}
                    onToggleOption={toggleOption}
                    onFieldChange={updateField}
                    onWantsMentorChange={changeWantsMentor}
                />
            )}
            {activeStep === "Confirm" && (
                <ConfirmStep formData={formData}/>
            )}

            {error && (
                <p role="alert" className="mt-4 text-sm text-[#b3261e]">{error}</p>
            )}

            <div className="flex justify-between mt-7.5 gap-3">
                {stepIndex > 0 && (
                    <button
                        onClick={() => goToStep(stepIndex - 1)}
                        disabled={submitting}
                        className="border border-[#14213D] bg-white text-[#14213D] px-6.5 py-3 rounded-md cursor-pointer disabled:opacity-50"
                    >
                        Back
                    </button>
                )}
                <button
                    onClick={isLastStep ? handleSubmit : handleContinue}
                    disabled={submitting}
                    className="bg-[#A8541F] hover:bg-[#8C4517] text-white px-6.5 py-3 rounded-md cursor-pointer ml-auto disabled:opacity-50"
                >
                    {nextLabel}
                </button>
            </div>
        </section>
    );
}

export default function Authentication() {
    const [selectedTab, setSelectedTab] = useState("signin");


    return(
        <div className="flex flex-col items-center justify-start w-155 max-w-155">
            <div className="flex border-b min-w-full mb-7.5" role="tablist">
                <button 
                    role="tab"
                    aria-selected={selectedTab === "signin"}
                    onClick={()=> {
                        console.log("sigin selected");
                        setSelectedTab("signin")
                    }}
                    className= "flex-1 p-3.5 border-b-2 border-solid -m-px border-b-transparent aria-selected:border-b-[#B87333]"
                >
                    Sign in
                </button>
                <button
                    role="tab"
                    aria-selected={selectedTab === "join"}
                    onClick={()=> {
                        console.log("join selected");
                        setSelectedTab("join")
                    }}
                    className="flex-1 p-3.5 border-b-2 border-solid -m-px border-b-transparent aria-selected:border-b-[#B87333]"
                >
                    Join
                </button>
            </div>
            {selectedTab === "signin" ? <SignIn onJoin={() => setSelectedTab("join")} /> : <Join />}
        </div>
    );
}