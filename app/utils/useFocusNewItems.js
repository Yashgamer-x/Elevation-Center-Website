import { useEffect, useRef } from "react";

// For a list with a "Show more" button. Call markNewItems before loading: the first item that is added gets the focus,
// so keyboard and screen reader users go on reading there. The items need tabIndex={-1}.
export default function useFocusNewItems(count) {
    const listRef = useRef(null);
    const firstNew = useRef(null);

    useEffect(() => {
        if (firstNew.current === null || count <= firstNew.current) return;
        listRef.current?.children[firstNew.current]?.focus({ preventScroll: true });
        firstNew.current = null;
    }, [count]);

    return { listRef, markNewItems: () => { firstNew.current = count; } };
}
