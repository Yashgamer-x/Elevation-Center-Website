import { useEffect, useState } from "react";
import { fetchUpcomingEvents } from "../api/eventsApi";
import { hasSession } from "../auth/session";
import { ChainBand } from "../components/landing/BrandMarks";
import EventCard from "../components/landing/EventCard";
import { fontLinks } from "../components/landing/fonts";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";
import useFocusNewItems from "../utils/useFocusNewItems";
import "../components/landing/landing.css";

export const meta = () => [{ title: "Upcoming events | Connecticut Manufacturing Ambassadors" }];

export const links = () => fontLinks;

// Fills whole rows of the three-column grid.
const PAGE_SIZE = 24;

// The public list of events that have not started yet.
export default function Events() {
    const [events, setEvents] = useState([]);
    const [nextPage, setNextPage] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // The tokens live in the browser, so this is only known after the page has loaded there.
    const [signedIn, setSignedIn] = useState(false);

    const { listRef, markNewItems } = useFocusNewItems(events.length);

    async function loadPage(page) {
        setLoading(true);
        setError("");
        try {
            const result = await fetchUpcomingEvents(page, PAGE_SIZE);
            setEvents((current) => {
                if (page === 0) return result.events;
                // An event added meanwhile can push one that is already shown onto the next page.
                const shown = new Set(current.map((event) => event.id));
                return [...current, ...result.events.filter((event) => !shown.has(event.id))];
            });
            setNextPage(page + 1);
            setHasMore(page + 1 < result.totalPages);
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setLoading(false);
        }
    }

    function showMore() {
        markNewItems();
        loadPage(nextPage);
    }

    useEffect(() => {
        setSignedIn(hasSession());
        loadPage(0);
    }, []);

    return(
        <div className="landing" id="top">
            <LandingHeader signedIn={signedIn}/>
            <main id="main" tabIndex={-1}>
                <section className="people">
                    <div className="col">
                        <span className="label">Events</span>
                        <h1>Upcoming events</h1>
                        <p className="lede">
                            Plant experiences, gatherings and student events. Everyone can look; active Ambassador and
                            Ambassador Plus members can register. Times are Connecticut time.
                        </p>

                        {events.length > 0 && (
                            <ul className="cards" ref={listRef}>
                                {events.map((event) => <EventCard key={event.id} event={event}/>)}
                            </ul>
                        )}

                        {!loading && !error && events.length === 0 && (
                            <p className="status">No events are planned right now. Please check back soon.</p>
                        )}
                        {loading && <p className="status" role="status">Loading events...</p>}
                        {error && <p className="alert" role="alert">{error}</p>}

                        {!loading && (error || hasMore) && (
                            <button type="button" className="btn ol more" onClick={showMore}>
                                {error ? "Try again" : "Show more"}
                            </button>
                        )}
                    </div>
                </section>
            </main>
            <ChainBand/>
            <LandingFooter/>
        </div>
    );
}
