import { Link } from "react-router";
import { ChainLinks, Wordmark } from "./BrandMarks";

// Used on the home page and on the Ambassador page, so the section links start with "/".
export default function LandingHeader({ signedIn }) {
    return(
        <header>
            <div className="col bar">
                <Link className="brand" to="/#top" aria-label="Connecticut Manufacturing Ambassadors, home">
                    <ChainLinks/>
                    <span className="vr" aria-hidden="true"/>
                    <Wordmark/>
                </Link>
                <nav aria-label="Main">
                    <Link to="/#why">Why manufacturing</Link>
                    <Link to="/#membership">Membership</Link>
                    <Link to="/#how">How it works</Link>
                    <Link to="/#badge">Badge</Link>
                    <Link to="/#events">Events</Link>
                    <Link to="/ambassadors">Ambassadors</Link>
                    <Link to="/#contact">Contact</Link>
                    {signedIn ? (
                        <Link className="btn cu" to="/dashboard">Dashboard</Link>
                    ) : (
                        <>
                            <Link className="keep" to="/#signin">Sign in</Link>
                            <Link className="btn cu" to="/#join">Join</Link>
                        </>
                    )}
                </nav>
            </div>
        </header>
    );
}
