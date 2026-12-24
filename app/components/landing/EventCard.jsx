import { Link } from "react-router";
import { formatLabel } from "../../utils/eventForm";
import { formatEventTime } from "../../utils/eventTime";

// One event in the public list. The title opens its page.
export default function EventCard({ event }) {
    return(
        <li className="ev" tabIndex={-1}>
            <span className="label">{formatLabel(event.format)}</span>
            <h2><Link to={`/events/${event.id}`}>{event.title}</Link></h2>
            {event.cancelled && <span className="flag">Cancelled</span>}
            {event.full && !event.cancelled && <span className="flag full">Full</span>}
            <p className="when">{formatEventTime(event.startsAt)}</p>
            <p>{event.location}</p>
        </li>
    );
}
