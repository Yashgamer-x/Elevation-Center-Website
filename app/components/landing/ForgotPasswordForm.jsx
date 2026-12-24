import { useRef, useState } from "react";
import { forgotPassword } from "../../api/authApi";
import { EMAIL_PATTERN } from "../../utils/validateJoinStep";
import FocusedHeading from "../FocusedHeading";
import Field from "./Field";

// Asks for a reset link. The answer is the same for every address, so it never shows who has an account.
export default function ForgotPasswordForm({ initialEmail = "", onBack }) {
    const [email, setEmail] = useState(initialEmail);
    const [emailError, setEmailError] = useState("");
    const [error, setError] = useState("");
    const [sending, setSending] = useState(false);
    const [sentTo, setSentTo] = useState("");
    const formRef = useRef(null);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const address = email.trim();
        if (!EMAIL_PATTERN.test(address)) {
            setEmailError("Enter a valid email address.");
            formRef.current.elements.email.focus();
            return;
        }

        setSending(true);
        try {
            await forgotPassword(address);
            setSentTo(address);
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setSending(false);
        }
    }

    const backToSignIn = (
        <p className="swap"><button type="button" onClick={onBack}>Back to sign in</button></p>
    );

    if (sentTo) {
        return(
            <div role="status">
                <FocusedHeading>Check your email</FocusedHeading>
                <p className="sub">
                    If {sentTo} has an account, a link to reset the password is on its way. It works once, for 30
                    minutes. If nothing arrives, check your spam folder.
                </p>
                {backToSignIn}
            </div>
        );
    }

    return(
        <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <FocusedHeading key="ask">Forgot your password?</FocusedHeading>
            <p className="sub">Enter your email address and we will send you a link to choose a new one.</p>
            <Field
                label="Email address"
                name="email"
                type="email"
                value={email}
                error={emailError}
                onChange={(event) => {
                    setEmail(event.target.value);
                    setEmailError("");
                }}
                autoComplete="email"
                required
            />
            {error && <p className="alert" role="alert">{error}</p>}
            <div className="nav">
                <button type="submit" className="btn cu full" disabled={sending}>
                    {sending ? "Sending..." : "Send reset link"}
                </button>
            </div>
            {backToSignIn}
        </form>
    );
}
