import { useEffect, useRef, useState } from "react";
import { Link, useLocation } from "react-router";
import { signOut } from "../../auth/session";
import FocusedHeading from "../FocusedHeading";
import JoinForm from "./JoinForm";
import ResendVerification from "./ResendVerification";
import SignInForm from "./SignInForm";

const TABS = [
    { id: "join", label: "Join" },
    { id: "signin", label: "Sign in" },
];

function Joined({ member }) {
    return(
        <div className="done" role="status">
            <FocusedHeading>Check your email</FocusedHeading>
            <p>
                Thank you, {member.firstName}. We sent a link to {member.email}. Open it within 24 hours to confirm that
                it was you who registered. Then sign in and choose your membership.
            </p>
            <ResendVerification email={member.email}/>
        </div>
    );
}

function AlreadySignedIn({ onSignedOut }) {
    const [signingOut, setSigningOut] = useState(false);

    async function handleSignOut() {
        setSigningOut(true);
        await signOut();
        onSignedOut();
    }

    return(
        <div className="done">
            <h3>You are signed in</h3>
            <p>Your membership, preferences and the Ambassador Toolkit are on your dashboard.</p>
            <div className="actions">
                <Link className="btn cu" to="/dashboard">Go to your dashboard</Link>
                <button type="button" className="btn ol" onClick={handleSignOut} disabled={signingOut}>
                    {signingOut ? "Signing out..." : "Sign out"}
                </button>
            </div>
        </div>
    );
}

// Where people join and sign in. Links to #join and #signin anywhere on the page open the matching tab.
export default function AccountSection({ signedIn, onSessionChange }) {
    const location = useLocation();
    const cardRef = useRef(null);
    const [tab, setTab] = useState("join");
    const [joinedMember, setJoinedMember] = useState(null);

    // location.key changes on every click, so a link works again after the visitor switched tabs by hand.
    useEffect(() => {
        if (location.hash === "#join") setTab("join");
        if (location.hash === "#signin") {
            setTab("signin");
            setJoinedMember(null);
        }
    }, [location.key, location.hash]);

    // The arrow keys, Home and End move between the tabs, as people expect from tabs.
    function handleTabKeys(event) {
        const current = TABS.findIndex(({ id }) => id === tab);
        const target = {
            ArrowRight: (current + 1) % TABS.length,
            ArrowLeft: (current - 1 + TABS.length) % TABS.length,
            Home: 0,
            End: TABS.length - 1,
        }[event.key];
        if (target === undefined) return;
        event.preventDefault();
        openTab(TABS[target].id);
    }

    function openTab(id) {
        setTab(id);
        document.getElementById(`tab-${id}`)?.focus();
    }

    function handleSignedOut() {
        onSessionChange(false);
        cardRef.current.focus();
    }

    let content;
    if (joinedMember) {
        content = <Joined member={joinedMember}/>;
    } else if (signedIn) {
        content = <AlreadySignedIn onSignedOut={handleSignedOut}/>;
    } else {
        content = (
            <>
                <div className="tabs" role="tablist" aria-label="Join or sign in" onKeyDown={handleTabKeys}>
                    {TABS.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            id={`tab-${id}`}
                            aria-selected={tab === id}
                            tabIndex={tab === id ? 0 : -1}
                            aria-controls="account-panel"
                            onClick={() => setTab(id)}
                        >
                            {label}
                        </button>
                    ))}
                </div>
                <div role="tabpanel" id="account-panel" aria-labelledby={`tab-${tab}`}>
                    {/* The key starts the sign-in form over when a link leads here, since the link decides what it shows. */}
                    {tab === "join"
                        ? <JoinForm onJoined={setJoinedMember}/>
                        : <SignInForm key={location.key} onJoin={() => openTab("join")}/>}
                </div>
            </>
        );
    }

    return(
        <section id="join" className="join" style={{ background: "var(--white)" }}>
            <div className="col">
                <aside>
                    <span className="label">Join</span>
                    <h2>Become a Connecticut Manufacturing Ambassador.</h2>
                    <p>Creating your account is free and takes about two minutes. You choose your membership after you
                        sign in.</p>
                    <ul>
                        <li>Only the program team sees your details, unless you ask to be on the Ambassador page.</li>
                        <li>We contact you only about the options you check.</li>
                        <li>The Ambassador page shows your name, occupation and organization, never your email.</li>
                    </ul>
                </aside>
                <div className="card" id="signin" ref={cardRef} tabIndex={-1}>{content}</div>
            </div>
        </section>
    );
}
