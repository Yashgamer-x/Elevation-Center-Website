import { Link, NavLink } from "react-router";
import Icon from "../Icon";
import SkipLink from "../SkipLink";
import useMenu from "../../utils/useMenu";
import { ChainLinks, HomeName } from "./BrandMarks";

// Used on every public page, so the section links start with "/". Where they do not fit next to each other, such as on a
// phone, they are in a menu behind a button. The Join or Dashboard button always stays in view.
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
                            <Icon name={open ? "close" : "menu"} size={26}/>
                            <span className="menu-word">Menu</span>
                        </button>
                        <div id="site-menu" className={open ? "links open" : "links"} onClick={close}>
                            <Link to="/#why">Why manufacturing</Link>
                            <Link to="/#membership">Membership</Link>
                            <Link to="/#how">How it works</Link>
                            <Link to="/#badge">Badge</Link>
                            <NavLink to="/events">Events</NavLink>
                            <NavLink to="/ambassadors">Ambassadors</NavLink>
                            <Link to="/#contact">Contact</Link>
                            {!signedIn && <Link to="/#signin">Sign in</Link>}
                        </div>
                        {signedIn ? (
                            <Link className="btn cu" to="/dashboard" onClick={close}>Dashboard</Link>
                        ) : (
                            <Link className="btn cu" to="/#join" onClick={close}>Join</Link>
                        )}
                    </nav>
                </div>
            </header>
        </>
    );
}
