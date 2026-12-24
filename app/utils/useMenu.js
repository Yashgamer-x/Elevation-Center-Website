import { useEffect, useRef, useState } from "react";

// Opens and closes a menu. Put menuRef around the button and the menu together, and buttonRef on the button. It closes on
// a click or a Tab that leaves it, and on Escape, which also gives the focus back to the button.
export default function useMenu() {
    const [open, setOpen] = useState(false);
    const menuRef = useRef(null);
    const buttonRef = useRef(null);

    useEffect(() => {
        if (!open) return;

        const onLeave = (event) => {
            if (!menuRef.current?.contains(event.target)) setOpen(false);
        };
        const onKeyDown = (event) => {
            if (event.key === "Escape") {
                setOpen(false);
                buttonRef.current?.focus();
            }
        };

        document.addEventListener("pointerdown", onLeave);
        document.addEventListener("focusin", onLeave);
        document.addEventListener("keydown", onKeyDown);
        return () => {
            document.removeEventListener("pointerdown", onLeave);
            document.removeEventListener("focusin", onLeave);
            document.removeEventListener("keydown", onKeyDown);
        };
    }, [open]);

    return { open, toggle: () => setOpen(!open), close: () => setOpen(false), menuRef, buttonRef };
}
