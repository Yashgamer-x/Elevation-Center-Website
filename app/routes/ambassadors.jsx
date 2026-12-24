import { useEffect, useState } from "react";
import { Link } from "react-router";
import { fetchAmbassadors } from "../api/ambassadorsApi";
import { hasSession } from "../auth/session";
import AmbassadorCard from "../components/landing/AmbassadorCard";
import { ChainBand } from "../components/landing/BrandMarks";
import { fontLinks } from "../components/landing/fonts";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";
import useFocusNewItems from "../utils/useFocusNewItems";
import "../components/landing/landing.css";

export const meta = () => [{ title: "Our Ambassadors | Connecticut Manufacturing Ambassadors" }];

export const links = () => fontLinks;

// Fills whole rows of the three-column grid.
const PAGE_SIZE = 24;

// The public list of members who agreed to be on it. The API decides who that is and what is shown about them.
export default function Ambassadors() {
    const [ambassadors, setAmbassadors] = useState([]);
    const [nextPage, setNextPage] = useState(0);
    const [hasMore, setHasMore] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    // The tokens live in the browser, so this is only known after the page has loaded there.
    const [signedIn, setSignedIn] = useState(false);

    const { listRef, markNewItems } = useFocusNewItems(ambassadors.length);

    async function loadPage(page) {
        setLoading(true);
        setError("");
        try {
            const result = await fetchAmbassadors(page, PAGE_SIZE);
            setAmbassadors((current) => (page === 0 ? result.ambassadors : [...current, ...result.ambassadors]));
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

    const nobodyListed = !loading && !error && ambassadors.length === 0;

    return(
        <div className="landing" id="top">
            <LandingHeader signedIn={signedIn}/>
            <main id="main" tabIndex={-1}>
                <section className="people">
                    <div className="col">
                        <span className="label">Our Ambassadors</span>
                        <h1>Meet the people behind Connecticut manufacturing.</h1>
                        <p className="lede">Members of the program who chose to be listed here.</p>

                        {ambassadors.length > 0 && (
                            <ul className="cards" ref={listRef}>
                                {/* The API sends no id, and the list only ever grows at the end. */}
                                {ambassadors.map((ambassador, index) => (
                                    <AmbassadorCard key={index} ambassador={ambassador}/>
                                ))}
                            </ul>
                        )}

                        {nobodyListed && <p className="status">Nobody is listed yet. Be the first.</p>}
                        {loading && <p className="status" role="status">Loading Ambassadors...</p>}
                        {error && <p className="alert" role="alert">{error}</p>}

                        {!loading && (error || hasMore) && (
                            <button type="button" className="btn ol more" onClick={showMore}>
                                {error ? "Try again" : "Show more"}
                            </button>
                        )}

                        <div className="note">
                            <b>Want to be listed?</b> This page is for active Ambassador and Ambassador Plus members.{" "}
                            {signedIn ? (
                                <Link to="/settings">Turn it on in your settings</Link>
                            ) : (
                                <><Link to="/#join">Join the program</Link> or <Link to="/#signin">sign in</Link></>
                            )}.
                        </div>
                    </div>
                </section>
            </main>
            <ChainBand/>
            <LandingFooter/>
        </div>
    );
}
