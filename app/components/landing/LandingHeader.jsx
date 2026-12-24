import { Link, NavLink } from "react-router";
import SkipLink from "../SkipLink";
import { ChainLinks, HomeName } from "./BrandMarks";

// Used on every public page, so the section links start with "/".
export default function LandingHeader({ signedIn }) {
    return(
        <>
            <SkipLink/>
            <header>
                <div className="col bar">
                    <Link className="brand" to="/#top">
                        <ChainLinks/>
                        <span className="vr" aria-hidden="true"/>
                        <HomeName/>
                    </Link>
                    <nav aria-label="Main">
                        <Link to="/#why">Why manufacturing</Link>
                        <Link to="/#membership">Membership</Link>
                        <Link to="/#how">How it works</Link>
                        <Link to="/#badge">Badge</Link>
                        <NavLink to="/events">Events</NavLink>
                        <NavLink to="/ambassadors">Ambassadors</NavLink>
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
        </>
    );
}
