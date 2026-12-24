import { useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { signIn } from "../../auth/session";
import FocusedHeading from "../FocusedHeading";
import Field from "./Field";
import ForgotPasswordForm from "./ForgotPasswordForm";
import ResendVerification from "./ResendVerification";

export default function SignInForm({ onJoin }) {
    const navigate = useNavigate();
    // The page a link wanted to open after signing in, such as the toolkit.
    const { state } = useLocation();
    const next = state?.next ?? "/dashboard";
    // The reset-password page links here for a new link.
    const [forgot, setForgot] = useState(Boolean(state?.forgot));
    const [cameBack, setCameBack] = useState(false); // from the "Forgot your password?" view
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [error, setError] = useState("");
    // The address of an account that still has to be confirmed, after trying to sign in to it.
    const [unverified, setUnverified] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");
        setUnverified("");
        setLoading(true);

        try {
            await signIn(email, password);
            navigate(next);
        } catch (apiError) {
            setError(apiError.message);
            if (apiError.code === "Account Not Verified") setUnverified(email.trim());
            setLoading(false);
        }
    }

    function handleBack() {
        setForgot(false);
        setCameBack(true);
    }

    if (forgot) return <ForgotPasswordForm initialEmail={email} onBack={handleBack}/>;

    return(
        <form onSubmit={handleSubmit}>
            {cameBack ? <FocusedHeading>Welcome back</FocusedHeading> : <h3>Welcome back</h3>}
            <p className="sub">Sign in to your Ambassadors account.</p>
            <Field
                label="Email address"
                name="email"
                type="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                autoComplete="email"
                required
            />
            <Field
                label="Password"
                name="password"
                type="password"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                autoComplete="current-password"
                required
            />
            {error && <p className="alert" role="alert">{error}</p>}
            {unverified && <ResendVerification email={unverified}/>}
            <div className="nav">
                <button type="submit" className="btn cu full" disabled={loading}>
                    {loading ? "Signing in..." : "Sign in"}
                </button>
            </div>
            <p className="swap">
                <button type="button" onClick={() => setForgot(true)}>Forgot your password?</button>
            </p>
            <p className="swap">
                Not a member yet? <button type="button" onClick={onJoin}>Become an Ambassador</button>
            </p>
        </form>
    );
}
