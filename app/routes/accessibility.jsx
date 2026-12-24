import { useEffect, useState } from "react";
import { hasSession } from "../auth/session";
import { ChainBand } from "../components/landing/BrandMarks";
import { CONTACT_EMAIL } from "../components/landing/ContactSection";
import { fontLinks } from "../components/landing/fonts";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";
import "../components/landing/landing.css";

export const meta = () => [{ title: "Accessibility | Connecticut Manufacturing Ambassadors" }];

export const links = () => fontLinks;

// What we aim for, and how to tell us about a barrier.
export default function Accessibility() {
    // The tokens live in the browser, so this is only known after the page has loaded there.
    const [signedIn, setSignedIn] = useState(false);
    useEffect(() => setSignedIn(hasSession()), []);

    return(
        <div className="landing" id="top">
            <LandingHeader signedIn={signedIn}/>
            <main id="main" tabIndex={-1}>
                <section className="people prose">
                    <div className="col">
                        <span className="label">Accessibility</span>
                        <h1>This website is for everyone.</h1>
                        <p>
                            We want everyone to be able to use this website, including people who use a screen reader, a
                            keyboard, voice control or a larger text size.
                        </p>
                        <h2>What we aim for</h2>
                        <p>
                            Our goal is to meet the Web Content Accessibility Guidelines (WCAG) 2.1, Level AA. We check
                            the pages with automated tools and by using them with a keyboard.
                        </p>
                        <h2>Tell us about a problem</h2>
                        <p>
                            If something does not work for you, or you need information from this website in another
                            format, write to <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>. Please tell us the
                            address of the page, what you were trying to do, and the browser or assistive technology you use.
                        </p>
                    </div>
                </section>
            </main>
            <ChainBand/>
            <LandingFooter/>
        </div>
    );
}
