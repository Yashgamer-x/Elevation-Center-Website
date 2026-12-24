import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { hasSession } from "../auth/session";
import AccountSection from "../components/landing/AccountSection";
import BadgeSection from "../components/landing/BadgeSection";
import { ChainBand } from "../components/landing/BrandMarks";
import { fontLinks } from "../components/landing/fonts";
import ContactSection from "../components/landing/ContactSection";
import EventsSection from "../components/landing/EventsSection";
import HeroSection from "../components/landing/HeroSection";
import HowItWorksSection from "../components/landing/HowItWorksSection";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";
import MembershipSection from "../components/landing/MembershipSection";
import WhySection from "../components/landing/WhySection";
import "../components/landing/landing.css";

export const meta = () => [{ title: "Connecticut Manufacturing Ambassadors" }];

export const links = () => fontLinks;

// The public home page, with joining and signing in at the bottom (#join and #signin).
export default function Home() {
    // Set by the settings page after the account was deleted.
    const accountDeleted = useLocation().state?.accountDeleted;

    // The tokens live in the browser, so this is only known after the page has loaded there.
    const [signedIn, setSignedIn] = useState(false);
    useEffect(() => setSignedIn(hasSession()), []);

    return(
        <div className="landing" id="top">
            <LandingHeader signedIn={signedIn}/>
            {accountDeleted && (
                <div className="notice" role="status">
                    <p className="col">Your account has been deleted. You can register again at any time.</p>
                </div>
            )}
            <main id="main" tabIndex={-1}>
                <HeroSection/>
                <WhySection/>
                <MembershipSection/>
                <ChainBand/>
                <BadgeSection/>
                <HowItWorksSection/>
                <EventsSection signedIn={signedIn}/>
                <AccountSection signedIn={signedIn} onSessionChange={setSignedIn}/>
                <ContactSection/>
            </main>
            <ChainBand/>
            <LandingFooter/>
        </div>
    );
}
