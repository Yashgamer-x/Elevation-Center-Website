import { useRef, useState } from "react";
import { Link } from "react-router";
import { EMAIL_PATTERN } from "../../utils/validateJoinStep";

const EVENTS = [
    {
        label: "Plant experience",
        title: "Tour a Connecticut manufacturer",
        text: "Arranged with ManufactureCT. Space is limited, so Ambassador Plus members register a few days early.",
    },
    {
        label: "Elevation Center gathering",
        title: "Network at the University",
        text: "An evening at the University of New Haven with a short speaker or panel.",
    },
    {
        label: "Students and new professionals",
        title: "Meet the people who hire",
        text: "Students meet Ambassadors and manufacturers in the same room.",
    },
];

// TODO: the address is not sent anywhere yet. Connect this to the newsletter platform before going live.
function NewsletterForm() {
    const [email, setEmail] = useState("");
    const [message, setMessage] = useState("");
    const [invalid, setInvalid] = useState(false);
    const inputRef = useRef(null);

    function handleSubmit(event) {
        event.preventDefault();
        const valid = EMAIL_PATTERN.test(email.trim());
        setInvalid(!valid);
        if (!valid) inputRef.current.focus();
        setMessage(valid
            ? "Thanks. You will get the first issue in February 2027."
            : "Enter a valid email address to subscribe.");
    }

    return(
        <>
            <form className="inl" onSubmit={handleSubmit} noValidate>
                <label htmlFor="newsletter-email">Your email address</label>
                <input
                    ref={inputRef}
                    id="newsletter-email"
                    type="email"
                    aria-invalid={invalid ? true : undefined}
                    aria-describedby={invalid ? "newsletter-message" : undefined}
                    autoComplete="email"
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                />
                <button className="btn cu" type="submit">Subscribe</button>
            </form>
            <div id="newsletter-message" className="okline" role="status">{message}</div>
        </>
    );
}

export default function EventsSection({ signedIn }) {
    return(
        <section id="events" style={{ paddingTop: 0 }}>
            <div className="col">
                <span className="label">Events and news</span>
                <h2>3–4 member events a year, plus a newsletter every two months.</h2>
                <div className="events">
                    {EVENTS.map((event) => (
                        <div key={event.title} className="ev">
                            <span className="label">{event.label}</span>
                            <h3>{event.title}</h3>
                            <p>{event.text}</p>
                        </div>
                    ))}
                </div>
                <p style={{ margin: "28px 0 0" }}><Link className="btn ol" to="/events">See upcoming events</Link></p>
                <div className="news">
                    <div className="panel">
                        <span className="label">Newsletter</span>
                        <h3>Free, every two months</h3>
                        <p>
                            A manufacturer spotlight, a student story, upcoming events and career openings. The first
                            issue arrives in February 2027.
                        </p>
                        <NewsletterForm/>
                    </div>
                    <div className="panel">
                        <span className="label">Members</span>
                        <h3>Ambassador Toolkit</h3>
                        <p>
                            Talking points, a career pathway sheet, three ready-made talks, social post templates and the
                            badge guide. Sign in with your member account to open it.
                        </p>
                        {signedIn ? (
                            <Link className="btn gh" to="/toolkit">Open the toolkit</Link>
                        ) : (
                            <Link className="btn gh" to="#signin" state={{ next: "/toolkit" }}>Open the toolkit</Link>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
}
