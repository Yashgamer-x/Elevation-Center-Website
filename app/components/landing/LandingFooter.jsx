import { Link } from "react-router";
import { LinkedInLink, Wordmark } from "./BrandMarks";

export default function LandingFooter() {
    return(
        <footer className="navy">
            <div className="col">
                <div>
                    <Link
                        className="brand lock"
                        to="#top"
                        style={{ alignItems: "flex-start", maxWidth: 300 }}
                    >
                        <Wordmark/>
                        <span className="tag" style={{ fontSize: 14 }}>Built in Connecticut</span>
                        <span className="sr-only">Back to top</span>
                    </Link>
                    <p style={{ marginTop: 16, maxWidth: "36ch" }}>
                        A University of New Haven Elevation Center program, in partnership with ManufactureCT.
                    </p>
                    <div style={{ marginTop: 18 }}><LinkedInLink/></div>
                </div>
                <div>
                    <h2>Program</h2>
                    <ul>
                        <li><Link to="/#why">Why manufacturing</Link></li>
                        <li><Link to="/#membership">Membership</Link></li>
                        <li><Link to="/#how">How it works</Link></li>
                        <li><Link to="/#badge">Member badge</Link></li>
                        <li><Link to="/events">Upcoming events</Link></li>
                        <li><Link to="/#events">Events and newsletter</Link></li>
                        <li><Link to="/ambassadors">Our Ambassadors</Link></li>
                        <li><Link to="/#contact">Contact us</Link></li>
                        <li><Link to="/accessibility">Accessibility</Link></li>
                    </ul>
                </div>
                <div>
                    <h2>Visit</h2>
                    <p>
                        The Elevation Center<br/>
                        University of New Haven<br/>
                        300 Boston Post Road<br/>
                        West Haven, CT 06516
                    </p>
                </div>
                <div className="legal">
                    © 2026 University of New Haven. Member details are used only by the program team and are never shared
                    without consent.
                </div>
            </div>
        </footer>
    );
}
