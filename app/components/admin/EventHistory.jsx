import { Link } from "react-router";
import { formatEventTime } from "../../utils/eventTime";

// What became of one registration. "Not checked in" rather than "absent": the team may not have recorded attendance.
function attendance(event, now = Date.now()) {
    if (event.attendedAt) return { label: "Attended", style: "bg-[#e3f4ea] text-[#17703f]" };
    if (event.cancelled) return { label: "Event cancelled", style: "bg-[#EFEAE2] text-[#5A6072]" };
    if (Date.parse(event.startsAt) > now) return { label: "Registered", style: "bg-[#E6EBF5] text-[#2B3F66]" };
    return { label: "Not checked in", style: "bg-[#FBEBDD] text-[#8A3F12]" };
}

// The events a member registered for, latest first, and whether they came. A registration they cancelled is not here.
export default function EventHistory({ events }) {
    const attended = events.filter((event) => event.attendedAt).length;

    return(
        <section className="mt-8">
            <h2 className="mb-3 text-[15px] font-semibold text-[#14213D]">Event history</h2>
            {events.length === 0 ? (
                <p className="text-sm text-[#5A6072]">This member is not registered for any event.</p>
            ) : (
                <>
                    <p className="mb-3 text-sm text-[#5A6072]">Registered for {events.length}, attended {attended}.</p>
                    <div className="overflow-hidden rounded-lg border border-[#E3DDD3] bg-white">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                                <tr>
                                    <th scope="col" className="px-4 py-3 font-semibold">Event</th>
                                    <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">Starts</th>
                                    <th scope="col" className="hidden px-4 py-3 font-semibold md:table-cell">Registered on</th>
                                    <th scope="col" className="px-4 py-3 font-semibold">Attendance</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                                {events.map((event) => {
                                    const { label, style } = attendance(event);
                                    return(
                                        <tr key={event.eventId}>
                                            <th scope="row" className="px-4 py-3 break-words font-normal">
                                                <Link to={`/admin/events/${event.eventId}`} className="font-semibold text-[#2B3F66] hover:underline">
                                                    {event.title}
                                                </Link>
                                                <span className="block text-[13px] text-[#5A6072] md:hidden">
                                                    {formatEventTime(event.startsAt)}
                                                </span>
                                            </th>
                                            <td className="hidden px-4 py-3 tabular-nums md:table-cell">{formatEventTime(event.startsAt)}</td>
                                            <td className="hidden px-4 py-3 tabular-nums md:table-cell">{formatEventTime(event.registeredAt)}</td>
                                            <td className="px-4 py-3">
                                                <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold whitespace-nowrap ${style}`}>
                                                    {label}
                                                </span>
                                            </td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    </div>
                </>
            )}
        </section>
    );
}
