import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { rejectAccount, verifyAccount } from "../api/authApi";
import FocusedHeading from "../components/FocusedHeading";
import { fontLinks } from "../components/landing/fonts";
import SingleCardPage from "../components/landing/SingleCardPage";
import "../components/landing/landing.css";

export const meta = () => [{ title: "Confirm your account | Connecticut Manufacturing Ambassadors" }];

export const links = () => fontLinks;

// Asks instead of confirming right away: mail programs open links to scan them, which must not enable an account.
function Question({ token, onAnswered, onInvalidLink }) {
    const [sending, setSending] = useState("");
    const [error, setError] = useState("");

    async function answer(name, send) {
        setError("");
        setSending(name);
        try {
            await send(token);
            onAnswered(name);
        } catch (apiError) {
            // 400: the link is wrong, has expired or was used already.
            if (apiError.status === 400) {
                onInvalidLink();
                return;
            }
            setError(apiError.message);
            setSending("");
        }
    }

    return(
        <>
            <h1>Did you register?</h1>
            <p className="sub">
                Your email address was used to join the Connecticut Manufacturing Ambassadors. The account stays off
                until you confirm it.
            </p>
            {error && <p className="alert" role="alert">{error}</p>}
            <div className="actions">
                <button
                    type="button"
                    className="btn ol"
                    disabled={Boolean(sending)}
                    onClick={() => answer("rejected", rejectAccount)}
                >
                    {sending === "rejected" ? "Deleting..." : "No, delete it"}
                </button>
                <button
                    type="button"
                    className="btn cu"
                    disabled={Boolean(sending)}
                    onClick={() => answer("verified", verifyAccount)}
                >
                    {sending === "verified" ? "Confirming..." : "Yes, this was me"}
                </button>
            </div>
        </>
    );
}

// Where the link in the verification email leads: /verify-account#token=...
export default function VerifyAccount() {
    const { hash } = useLocation();
    // "loading" until the page runs in the browser, because the part after the # never reaches the server.
    const [status, setStatus] = useState("loading");
    const token = new URLSearchParams(hash.slice(1)).get("token");

    useEffect(() => setStatus(token ? "question" : "invalid"), [token]);

    return(
        <SingleCardPage>
            {status === "question" && (
                <Question key={token} token={token} onAnswered={setStatus} onInvalidLink={() => setStatus("invalid")}/>
            )}
            {status === "invalid" && (
                <>
                    <FocusedHeading as="h1">This link does not work</FocusedHeading>
                    <p className="sub">
                        Links work once, for 24 hours. If you already confirmed your account, just sign in. If not, sign
                        in to get a new link.
                    </p>
                    <Link className="btn cu" to="/#signin">Sign in</Link>
                </>
            )}
            {status === "verified" && (
                <div role="status">
                    <FocusedHeading as="h1">Your account is confirmed</FocusedHeading>
                    <p className="sub">Welcome to the network. You can sign in now.</p>
                    <Link className="btn cu" to="/#signin">Sign in</Link>
                </div>
            )}
            {status === "rejected" && (
                <div role="status">
                    <FocusedHeading as="h1">The account was deleted</FocusedHeading>
                    <p className="sub">Thank you for telling us. Your email address is no longer registered with us.</p>
                    <Link className="btn ol" to="/">Go to the home page</Link>
                </div>
            )}
        </SingleCardPage>
    );
}
