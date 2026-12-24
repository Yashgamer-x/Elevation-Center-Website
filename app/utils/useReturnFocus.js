import { useEffect, useRef } from "react";

// For a button that is replaced by a form or a question while open is true. Put the returned ref on the button: it gets
// the focus back when that closes, instead of the keyboard starting again at the top of the page.
export default function useReturnFocus(open) {
    const buttonRef = useRef(null);
    const wasOpen = useRef(open);

    useEffect(() => {
        if (wasOpen.current && !open) buttonRef.current?.focus();
        wasOpen.current = open;
    }, [open]);

    return buttonRef;
}
