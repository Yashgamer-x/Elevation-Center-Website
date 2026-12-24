import { useSearchParams } from "react-router";

// Filters and a page number that live in the address (?status=...&page=2), so a refresh or the back button keeps them.
// names are the filters the page has. filters has a value for each one, "" when it is not set.
export default function useListFilters(names) {
    const [searchParams, setSearchParams] = useSearchParams();
    const filters = Object.fromEntries(names.map((name) => [name, searchParams.get(name) ?? ""]));
    const page = Math.max(0, Number.parseInt(searchParams.get("page") ?? "0", 10) || 0);

    // Takes only what changed, for example { status: "ACTIVE" }; "" clears a filter. Any change starts again from the first page.
    function changeFilters(changes) {
        const next = new URLSearchParams(searchParams);
        for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value);
            else next.delete(name);
        }
        next.delete("page");
        setSearchParams(next, { replace: true });
    }

    function goToPage(nextPage) {
        const next = new URLSearchParams(searchParams);
        if (nextPage > 0) next.set("page", String(nextPage));
        else next.delete("page");
        setSearchParams(next);
    }

    return { filters, page, changeFilters, goToPage };
}
