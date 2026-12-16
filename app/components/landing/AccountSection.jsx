import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import { signOut } from "../../auth/session";
import { TIERS } from "../../data/joinOptions";
import { ProudMemberBadge } from "./BrandMarks";
import JoinForm from "./JoinForm";
import SignInForm from "./SignInForm";

const TABS = [
    { id: "join", label: "Join" },
    { id: "signin", label: "Sign in" },
];

function Joined({ member }) {
    const isStudent = member.tier === "Student";
    const price = TIERS.find((tier) => tier.name === member.tier).price;

    return(
        <div className="done" role="status">
            <ProudMemberBadge/>
            <h3>{isStudent ? "Welcome to the network" : "Registration received"}</h3>
            <p>
                {isStudent
                    ? `Your free Student membership is registered. It becomes active once the program team has verified ${member.email}.`
                    : `Thank you, ${member.firstName}. We will email ${member.email} with instructions to pay your ${price} dues and activate your membership.`}
            </p>
            <p style={{ marginTop: -12 }}>Your Proud Member badge arrives with your welcome email.</p>
            <Link className="btn cu" to="/dashboard">Go to your dashboard</Link>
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
    const [tab, setTab] = useState("join");
    const [joinedMember, setJoinedMember] = useState(null);

    // location.key changes on every click, so a link works again after the visitor switched tabs by hand.
    useEffect(() => {
        if (location.hash === "#join") setTab("join");
        if (location.hash === "#signin") setTab("signin");
    }, [location.key, location.hash]);

    function handleJoined(member) {
        setJoinedMember(member);
        onSessionChange(true);
    }

    let content;
    if (joinedMember) {
        content = <Joined member={joinedMember}/>;
    } else if (signedIn) {
        content = <AlreadySignedIn onSignedOut={() => onSessionChange(false)}/>;
    } else {
        content = (
            <>
                <div className="tabs" role="tablist" aria-label="Join or sign in">
                    {TABS.map(({ id, label }) => (
                        <button
                            key={id}
                            type="button"
                            role="tab"
                            id={`tab-${id}`}
                            aria-selected={tab === id}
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
                        ? <JoinForm onJoined={handleJoined}/>
                        : <SignInForm key={location.key} onJoin={() => setTab("join")}/>}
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
                    <p>It takes about two minutes. Students join free with their school email.</p>
                    <ul>
                        <li>Your details are only seen by the program team.</li>
                        <li>We contact you only about the options you check.</li>
                        <li>You choose whether your name appears on the Ambassador page.</li>
                    </ul>
                </aside>
                <div className="card" id="signin">{content}</div>
            </div>
        </section>
    );
}
