import { useEffect, useRef } from "react";
import { Link } from "react-router";
import { tierLabel } from "../../utils/memberDisplay";
import { formatEventTime, formatTimeOfDay } from "../../utils/eventTime";
import { fullName } from "../../utils/userDisplay";

const wideCell = "hidden px-4 py-3 md:table-cell";

// Checked in or not, with the button to change it.
function CheckIn({ member, disabled, saving, onChange }) {
    const name = fullName(member);
    if (member.attendedAt) {
        return(
            <>
                <span className="block font-semibold whitespace-nowrap text-[#17703f]">
                    ✓ In at {formatTimeOfDay(member.attendedAt)}
                </span>
                <button
                    type="button"
                    id={`check-in-${member.userId}`}
                    onClick={() => onChange(member, false)}
                    disabled={disabled}
                    aria-label={`Undo check-in of ${name}`}
                    className="cursor-pointer py-1 text-[13px] font-semibold text-[#2B3F66] underline disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saving ? "Saving..." : "Undo"}
                </button>
            </>
        );
    }
    return(
        <button
            type="button"
            id={`check-in-${member.userId}`}
            onClick={() => onChange(member, true)}
            disabled={disabled}
            aria-label={`Check in ${name}`}
            className="cursor-pointer rounded-md bg-[#17703f] px-4 py-2.5 text-sm font-semibold whitespace-nowrap text-white hover:bg-[#125a32] disabled:cursor-not-allowed disabled:opacity-50"
        >
            {saving ? "Saving..." : "Check in"}
        </button>
    );
}

// One row per member who has a place at an event. With checkInOpen, each row can be checked in. On a phone the email and
// membership move under the name, so the button is always in view. busyId is the member being saved.
export default function RegistrationsTable({ members, checkInOpen, busyId, onCheckIn, emptyText }) {
    // "Check in" and "Undo" replace each other, so once it is saved the keyboard continues at the new button.
    const savingId = useRef(null);
    useEffect(() => {
        if (savingId.current !== null && busyId === null && document.activeElement === document.body) {
            document.getElementById(`check-in-${savingId.current}`)?.focus();
        }
        savingId.current = busyId;
    }, [busyId]);

    return(
        <div className="overflow-hidden rounded-lg border border-[#E3DDD3] bg-white">
            <table className="w-full text-left text-sm">
                <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                    <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Name</th>
                        <th scope="col" className={`${wideCell} font-semibold`}>Email</th>
                        <th scope="col" className={`${wideCell} font-semibold`}>Membership</th>
                        <th scope="col" className={`${wideCell} font-semibold`}>Registered on</th>
                        {checkInOpen && <th scope="col" className="px-4 py-3 text-right font-semibold">Attended</th>}
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                    {members.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-[#5A6072]">{emptyText}</td>
                        </tr>
                    )}
                    {members.map((member) => (
                        <tr key={member.userId}>
                            <th scope="row" className="px-4 py-3 break-words font-normal">
                                <Link to={`/admin/members/${member.userId}`} className="font-semibold text-[#2B3F66] hover:underline">
                                    {fullName(member)}
                                </Link>
                                <span className="block text-[13px] break-all text-[#5A6072] md:hidden">{member.email}</span>
                                <span className="block text-[13px] text-[#5A6072] md:hidden">
                                    {member.tier ? tierLabel(member.tier) : "No membership"}
                                </span>
                            </th>
                            <td className={`${wideCell} max-w-56 break-words`}>{member.email}</td>
                            <td className={wideCell}>{member.tier ? tierLabel(member.tier) : "None"}</td>
                            <td className={`${wideCell} tabular-nums`}>{formatEventTime(member.registeredAt)}</td>
                            {checkInOpen && (
                                <td className="px-4 py-3 text-right tabular-nums">
                                    <CheckIn
                                        member={member}
                                        disabled={busyId !== null}
                                        saving={busyId === member.userId}
                                        onChange={onCheckIn}
                                    />
                                </td>
                            )}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
