import { useState } from "react";
import { resendVerification } from "../../api/authApi";

// Sends a new link to confirm the account. For people who registered but cannot find the email.
export default function ResendVerification({ email }) {
    const [status, setStatus] = useState("idle"); // idle, sending or sent
    const [error, setError] = useState("");

    async function handleClick() {
        setError("");
        setStatus("sending");
        try {
            await resendVerification(email);
            setStatus("sent");
        } catch (apiError) {
            setError(apiError.message);
            setStatus("idle");
        }
    }

    if (status === "sent") {
        return <p className="swap" role="status">A new link is on its way. If nothing arrives, check your spam folder.</p>;
    }

    return(
        <>
            {error && <p className="alert" role="alert">{error}</p>}
            <p className="swap">
                No email?{" "}
                <button type="button" onClick={handleClick} disabled={status === "sending"}>
                    {status === "sending" ? "Sending..." : "Send a new link"}
                </button>
            </p>
        </>
    );
}
