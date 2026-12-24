// Three lines that turn into a cross while the menu is open. The styles are in app.css.
export default function MenuIcon({ open, className = "" }) {
    return(
        <span className={`menu-icon ${open ? "open" : ""} ${className}`} aria-hidden="true">
            <span/><span/><span/>
        </span>
    );
}
