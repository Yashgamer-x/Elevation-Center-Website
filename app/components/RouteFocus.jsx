import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";

// A click on a link changes the page without loading a new one, so a screen reader says nothing and the keyboard stays
// where the old link was. This moves the focus to the section the link points to, or else to the top of the new page,
// where its title is read out. Filters and page numbers (?status=...) leave the focus alone.
export default function RouteFocus() {
    const { pathname, hash, key } = useLocation();
    const topRef = useRef(null);
    const shown = useRef(null); // the address before this one; null on the first load, which the browser handles
    const [title, setTitle] = useState("");

    useEffect(() => {
        const before = shown.current;
        shown.current = { pathname, hash };
        if (!before) return;

        const section = hash && hash !== "#top" && document.getElementById(hash.slice(1));
        if (section) {
            if (!section.hasAttribute("tabindex")) section.setAttribute("tabindex", "-1");
            section.focus({ preventScroll: true });
        } else if (before.pathname !== pathname || hash === "#top") {
            setTitle(document.title);
            topRef.current.focus({ preventScroll: true });
        }
    }, [pathname, hash, key]);

    return <p ref={topRef} role="status" tabIndex={-1} className="sr-only">{title}</p>;
}
