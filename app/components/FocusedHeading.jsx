import { useEffect, useRef } from "react";

// A heading that takes the focus when it appears. For a view that replaces the one whose button was just used, so that
// keyboard and screen reader users continue at the top of the new view.
export default function FocusedHeading({ as: Heading = "h3", children }) {
    const ref = useRef(null);
    useEffect(() => ref.current.focus({ preventScroll: true }), []);

    return <Heading ref={ref} tabIndex={-1}>{children}</Heading>;
}
