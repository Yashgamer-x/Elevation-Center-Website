import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { resetPassword } from "../auth/session";
import { ChainLinks, Wordmark } from "../components/landing/BrandMarks";
import Field from "../components/landing/Field";
import { fontLinks } from "../components/landing/fonts";
import { passwordError } from "../utils/validateJoinStep";
import "../components/landing/landing.css";

export const meta = () => [{ title: "Choose a new password | Connecticut Manufacturing Ambassadors" }];

export const links = () => fontLinks;

function InvalidLink() {
    return(
        <>
            <h3>This link does not work</h3>
            <p className="sub">Reset links work once, for 30 minutes. You can ask for a new one.</p>
            <Link className="btn cu" to="/#signin" state={{ forgot: true }}>Get a new link</Link>
        </>
    );
}

function NewPasswordForm({ token, onDone, onInvalidLink }) {
    const formRef = useRef(null);
    const [form, setForm] = useState({ password: "", confirmPassword: "" });
    const [errors, setErrors] = useState({});
    const [error, setError] = useState("");
    const [saving, setSaving] = useState(false);

    function handleChange(event) {
        setForm({ ...form, [event.target.name]: event.target.value });
        setErrors({ ...errors, [event.target.name]: "" });
    }

    async function handleSubmit(event) {
        event.preventDefault();
        setError("");

        const found = {
            password: passwordError(form.password),
            confirmPassword: form.password === form.confirmPassword ? "" : "The two passwords do not match.",
        };
        setErrors(found);
        const firstBad = Object.keys(found).find((name) => found[name]);
        if (firstBad) {
            formRef.current.elements[firstBad].focus();
            return;
        }

        setSaving(true);
        try {
            await resetPassword(token, form.password);
            onDone();
        } catch (apiError) {
            // 400: the link is wrong, has expired or was used already.
            if (apiError.status === 400) {
                onInvalidLink();
                return;
            }
            setError(apiError.message);
            setSaving(false);
        }
    }

    return(
        <form ref={formRef} onSubmit={handleSubmit} noValidate>
            <h3>Choose a new password</h3>
            <p className="sub">You will use it the next time you sign in.</p>
            <Field
                label="New password"
                name="password"
                type="password"
                hint="At least 8 characters, with an uppercase letter, a lowercase letter, a number, and one of _ @ $ ! % * ? & -"
                autoComplete="new-password"
                value={form.password}
                error={errors.password}
                onChange={handleChange}
            />
            <Field
                label="Confirm new password"
                name="confirmPassword"
                type="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                error={errors.confirmPassword}
                onChange={handleChange}
            />
            {error && <p className="alert" role="alert">{error}</p>}
            <div className="nav">
                <button type="submit" className="btn cu full" disabled={saving}>
                    {saving ? "Saving..." : "Save new password"}
                </button>
            </div>
        </form>
    );
}

// Where the link in the reset email leads: /reset-password#token=...
export default function ResetPassword() {
    const { hash } = useLocation();
    // "loading" until the page runs in the browser, because the part after the # never reaches the server.
    const [status, setStatus] = useState("loading");
    const token = new URLSearchParams(hash.slice(1)).get("token");

    useEffect(() => setStatus(token ? "form" : "invalid"), [token]);

    return(
        <div className="landing single">
            <header>
                <div className="col bar">
                    <Link className="brand" to="/" aria-label="Connecticut Manufacturing Ambassadors, home">
                        <ChainLinks/>
                        <span className="vr" aria-hidden="true"/>
                        <Wordmark/>
                    </Link>
                </div>
            </header>
            <main className="col">
                <div className="card">
                    {status === "form" && (
                        <NewPasswordForm
                            key={token}
                            token={token}
                            onDone={() => setStatus("done")}
                            onInvalidLink={() => setStatus("invalid")}
                        />
                    )}
                    {status === "invalid" && <InvalidLink/>}
                    {status === "done" && (
                        <div role="status">
                            <h3>Your password was changed</h3>
                            <p className="sub">Sign in with your new password.</p>
                            <Link className="btn cu" to="/#signin">Sign in</Link>
                        </div>
                    )}
                </div>
            </main>
        </div>
    );
}
