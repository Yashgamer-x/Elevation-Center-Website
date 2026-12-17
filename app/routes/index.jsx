import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { hasSession } from "../auth/session";
import AccountSection from "../components/landing/AccountSection";
import BadgeSection from "../components/landing/BadgeSection";
import { ChainBand } from "../components/landing/BrandMarks";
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

export const links = () => [
    { rel: "preconnect", href: "https://fonts.googleapis.com" },
    { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
    {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Roboto+Slab:wght@400;600;700&family=Barlow+Condensed:wght@500;600&family=Source+Sans+3:wght@400;600;700&display=swap",
    },
];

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
            <main>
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
