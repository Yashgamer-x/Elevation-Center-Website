import { Link } from "react-router";
import { formatLabel, registeredCount } from "../../utils/eventForm";
import { formatEventTime } from "../../utils/eventTime";

// One row per event. Every time is Connecticut time.
export default function EventsTable({ events }) {
    return(
        <div className="overflow-x-auto rounded-lg border border-[#E3DDD3] bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                    <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Event</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Format</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Starts</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Registration opens</th>
                        <th scope="col" className="px-4 py-3 text-right font-semibold">Registered</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                    {events.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-[#5A6072]">No events yet.</td>
                        </tr>
                    )}
                    {events.map((event) => (
                        <tr key={event.id} className="align-top">
                            <th scope="row" className="max-w-xs px-4 py-3 break-words font-normal">
                                <Link to={`/admin/events/${event.id}`} className="font-semibold text-[#2B3F66] hover:underline">
                                    {event.title}
                                </Link>
                                {event.cancelledAt && (
                                    <span className="ml-2 rounded bg-[#b3261e] px-1.5 py-0.5 text-[11px] font-bold uppercase tracking-wide text-white">
                                        Cancelled
                                    </span>
                                )}
                                <span className="block text-[13px] text-[#5A6072]">{event.host}, {event.location}</span>
                            </th>
                            <td className="px-4 py-3">{formatLabel(event.format)}</td>
                            <td className="px-4 py-3 tabular-nums">{formatEventTime(event.startsAt)}</td>
                            <td className="px-4 py-3 tabular-nums">
                                {formatEventTime(event.registrationOpensAt)}
                                {event.plusRegistrationOpensAt && (
                                    <span className="block text-[13px] text-[#5A6072]">
                                        Ambassador Plus: {formatEventTime(event.plusRegistrationOpensAt)}
                                    </span>
                                )}
                            </td>
                            <td className="px-4 py-3 text-right whitespace-nowrap tabular-nums">
                                <Link
                                    to={`/admin/events/${event.id}/registrations`}
                                    aria-label={`${registeredCount(event)} registered for ${event.title}`}
                                    className="font-semibold text-[#2B3F66] hover:underline"
                                >
                                    {registeredCount(event)}
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
