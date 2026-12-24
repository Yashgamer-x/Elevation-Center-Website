import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { cancelRegistration, fetchRegistration, registerForEvent } from "../../auth/registrationApi";
import { isAdminSession } from "../../auth/session";
import { formatEventTime } from "../../utils/eventTime";
import useReturnFocus from "../../utils/useReturnFocus";

// The reasons a member can do something about, on their dashboard.
const MEMBERSHIP_LINKS = {
    NO_MEMBERSHIP: "Choose a membership",
    FREE_MEMBERSHIP: "Upgrade your membership",
    AWAITING_PAYMENT: "See your membership",
    MEMBERSHIP_LAPSED: "See your membership",
};

const places = (count) => (count === 1 ? "1 place left" : `${count} places left`);

// Lets a signed in member register for an event and cancel, or says why they cannot. The API decides which.
// onChange gets the new state after every answer, and onSignedOut runs when the session turns out to have ended.
export default function RegistrationPanel({ eventId, onChange, onSignedOut }) {
    const [registration, setRegistration] = useState(null);
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const panelRef = useRef(null);
    const cancelRef = useReturnFocus(confirming);

    // The button that was used is often gone after an answer. Then the keyboard continues at this panel.
    const wasBusy = useRef(false);
    useEffect(() => {
        if (wasBusy.current && !busy && document.activeElement === document.body) panelRef.current?.focus();
        wasBusy.current = busy;
    }, [busy]);

    function show(result) {
        setRegistration(result);
        onChange(result);
    }

    async function load() {
        setError("");
        try {
            show(await fetchRegistration(eventId));
        } catch (apiError) {
            if (apiError.status === 401) onSignedOut();
            else setError(apiError.message);
        }
    }

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventId]);

    async function change(action) {
        setBusy(true);
        setError("");
        try {
            show(await action(eventId));
        } catch (apiError) {
            if (apiError.status === 401) {
                onSignedOut();
                return;
            }
            // Something changed since the page was opened, such as the last place being taken: show how it stands now.
            await load();
            setError(apiError.message);
        } finally {
            setConfirming(false);
            setBusy(false);
        }
    }

    if (!registration) {
        return(
            <div className="note">
                {error ? (
                    <>
                        <p className="alert" role="alert">{error}</p>
                        <button type="button" className="btn ol" onClick={load}>Try again</button>
                    </>
                ) : (
                    <p role="status">Checking your registration...</p>
                )}
            </div>
        );
    }

    const { registered, canRegister, reason, message, opensAt, placesLeft } = registration;
    const adminWithoutMembership = reason === "NO_MEMBERSHIP" && isAdminSession();
    const membershipLink = !adminWithoutMembership && MEMBERSHIP_LINKS[reason];

    return(
        <div className="note reg" ref={panelRef} tabIndex={-1}>
            <div role="status">
                {registered && <p><b>You are registered.</b> We look forward to seeing you there.</p>}
                {canRegister && <p><b>Registration is open.</b> {places(placesLeft)}.</p>}
                {reason && (
                    <p>
                        <b>You cannot register right now.</b>{" "}
                        {adminWithoutMembership ? "Admin accounts have no membership, so they cannot register." : message}
                        {opensAt && ` It opens for you on ${formatEventTime(opensAt)}, Connecticut time.`}
                    </p>
                )}
            </div>
            {/* After a refusal the reason above usually says the same, so it is not repeated. */}
            {error && error !== message && <p className="alert" role="alert">{error}</p>}

            {canRegister && (
                <button type="button" className="btn cu" disabled={busy} onClick={() => change(registerForEvent)}>
                    {busy ? "Registering..." : "Register"}
                </button>
            )}
            {membershipLink && <Link className="btn cu" to="/dashboard">{membershipLink}</Link>}
            {registered && !confirming && (
                <button type="button" className="btn ol" ref={cancelRef} onClick={() => setConfirming(true)}>
                    Cancel my registration
                </button>
            )}
            {registered && confirming && (
                <>
                    <p>Your place goes to someone else if the event fills up.</p>
                    <div className="choices">
                        <button type="button" className="btn ol" autoFocus disabled={busy} onClick={() => setConfirming(false)}>
                            Keep my place
                        </button>
                        <button type="button" className="btn danger" disabled={busy} onClick={() => change(cancelRegistration)}>
                            {busy ? "Cancelling..." : "Yes, cancel it"}
                        </button>
                    </div>
                </>
            )}
        </div>
    );
}
