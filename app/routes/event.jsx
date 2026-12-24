import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { fetchPublicEvent } from "../api/eventsApi";
import { hasSession } from "../auth/session";
import { ChainBand } from "../components/landing/BrandMarks";
import { fontLinks } from "../components/landing/fonts";
import LandingFooter from "../components/landing/LandingFooter";
import LandingHeader from "../components/landing/LandingHeader";
import RegistrationPanel from "../components/landing/RegistrationPanel";
import { formatLabel } from "../utils/eventForm";
import { formatEventTime } from "../utils/eventTime";
import "../components/landing/landing.css";

export const meta = () => [{ title: "Event | Connecticut Manufacturing Ambassadors" }];

export const links = () => fontLinks;

function EventDetails({ event, signedIn, onRegistrationChange, onSignedOut }) {
    const started = Date.parse(event.startsAt) <= Date.now();

    return(
        <>
            <span className="label">{formatLabel(event.format)}</span>
            <h1>{event.title}</h1>
            {event.cancelled && <p className="note" role="status"><b>This event is cancelled.</b></p>}
            {!event.cancelled && started && <p className="note" role="status">This event has already started or is over.</p>}

            <p className="about">{event.description}</p>

            <dl className="sum">
                <div><dt>When</dt><dd>{formatEventTime(event.startsAt)}, Connecticut time</dd></div>
                <div><dt>Where</dt><dd>{event.location}</dd></div>
                <div><dt>Host</dt><dd>{event.host}</dd></div>
                <div><dt>Places</dt><dd>{event.capacity}{event.full && !event.cancelled && !started && " (all taken)"}</dd></div>
                {!event.cancelled && !started && (
                    <>
                        {event.plusRegistrationOpensAt && (
                            <div>
                                <dt>Ambassador Plus registration</dt>
                                <dd>From {formatEventTime(event.plusRegistrationOpensAt)}</dd>
                            </div>
                        )}
                        <div>
                            <dt>{event.plusRegistrationOpensAt ? "All members registration" : "Registration"}</dt>
                            <dd>From {formatEventTime(event.registrationOpensAt)}</dd>
                        </div>
                    </>
                )}
            </dl>

            {!event.cancelled && !started && (signedIn ? (
                <RegistrationPanel
                    key={event.id}
                    eventId={event.id}
                    onChange={onRegistrationChange}
                    onSignedOut={onSignedOut}
                />
            ) : (
                <div className="note">
                    {event.full && <><b>This event is full.</b> A place may open up if someone cancels.<br/></>}
                    <b>Who can register?</b> Members with an active Ambassador or Ambassador Plus membership.{" "}
                    <Link to="/#join">Join the program</Link> or{" "}
                    <Link to="/#signin" state={{ next: `/events/${event.id}` }}>sign in</Link>.
                </div>
            ))}
        </>
    );
}

// The public page of one event. It keeps working after the event, so shared links do not break.
export default function EventPage() {
    const { eventId } = useParams();
    const [event, setEvent] = useState(null);
    const [error, setError] = useState(null);

    // The tokens live in the browser, so this is only known after the page has loaded there.
    const [signedIn, setSignedIn] = useState(false);

    async function loadEvent() {
        setEvent(null);
        setError(null);
        try {
            setEvent(await fetchPublicEvent(eventId));
        } catch (apiError) {
            setError(apiError);
        }
    }

    useEffect(() => {
        setSignedIn(hasSession());
        loadEvent();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [eventId]);

    // Tabs and screen readers show the name of the event once it is known.
    const title = event?.title;
    useEffect(() => {
        if (title) document.title = `${title} | Connecticut Manufacturing Ambassadors`;
    }, [title]);

    // 400: the address has something other than a number in it.
    const missing = error?.status === 404 || error?.status === 400;

    return(
        <div className="landing" id="top">
            <LandingHeader signedIn={signedIn}/>
            <main id="main" tabIndex={-1}>
                <section className="people event">
                    <div className="col">
                        <p className="back"><Link to="/events">All upcoming events</Link></p>
                        {event && (
                            <EventDetails
                                event={event}
                                signedIn={signedIn}
                                onRegistrationChange={({ placesLeft }) =>
                                    setEvent((current) => ({ ...current, full: placesLeft === 0 }))}
                                onSignedOut={() => setSignedIn(false)}
                            />
                        )}
                        {!event && !error && <p className="status" role="status">Loading event...</p>}
                        {missing && (
                            <>
                                <h1>We could not find this event.</h1>
                                <p className="lede">It may have been removed, or the link may be wrong.</p>
                            </>
                        )}
                        {error && !missing && (
                            <>
                                <p className="alert" role="alert">{error.message}</p>
                                <button type="button" className="btn ol more" onClick={loadEvent}>Try again</button>
                            </>
                        )}
                    </div>
                </section>
            </main>
            <ChainBand/>
            <LandingFooter/>
        </div>
    );
}
