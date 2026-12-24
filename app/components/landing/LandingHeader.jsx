import { Link, NavLink } from "react-router";
import MenuIcon from "../MenuIcon";
import SkipLink from "../SkipLink";
import useMenu from "../../utils/useMenu";
import { ChainLinks, HomeName } from "./BrandMarks";

// Used on every public page, so the section links start with "/". Where they do not fit next to each other, such as on a
// phone, they are in a panel that a button slides in. The Join or Dashboard button always stays in view.
export default function LandingHeader({ signedIn }) {
    const { open, toggle, close, menuRef, buttonRef } = useMenu();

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
                    <nav aria-label="Main" ref={menuRef}>
                        <button
                            ref={buttonRef}
                            type="button"
                            className="menu-btn"
                            onClick={toggle}
                            aria-expanded={open}
                            aria-controls="site-menu"
                        >
                            <MenuIcon open={open}/>
                            <span className="menu-word">Menu</span>
                        </button>
                        <div id="site-menu" className={open ? "links open" : "links"}>
                            {/* The titles and the groups only show in the panel. */}
                            <div className="group">
                                <p className="group-title">Explore</p>
                                <Link to="/#why" onClick={close}>Why manufacturing</Link>
                                <Link to="/#membership" onClick={close}>Membership</Link>
                                <Link to="/#how" onClick={close}>How it works</Link>
                                <Link to="/#badge" onClick={close}>Badge</Link>
                            </div>
                            <div className="group">
                                <p className="group-title">Community</p>
                                <NavLink to="/events" onClick={close}>Events</NavLink>
                                <NavLink to="/ambassadors" onClick={close}>Ambassadors</NavLink>
                                <Link to="/#contact" onClick={close}>Contact</Link>
                            </div>
                            {!signedIn && (
                                <div className="group account">
                                    <p className="group-title">Already a member?</p>
                                    <Link to="/#signin" onClick={close}>Sign in</Link>
                                </div>
                            )}
                        </div>
                        {signedIn ? (
                            <Link className="btn cu" to="/dashboard" onClick={close}>Dashboard</Link>
                        ) : (
                            <Link className="btn cu" to="/#join" onClick={close}>Join</Link>
                        )}
                    </nav>
                </div>
                {/* Dims the page behind the panel. A tap on it closes the menu, as it does anywhere outside. */}
                <div className={open ? "scrim open" : "scrim"} aria-hidden="true"/>
            </header>
        </>
    );
}
