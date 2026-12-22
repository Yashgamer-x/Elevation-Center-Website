import { Link } from "react-router";
import { tierLabel } from "../../utils/memberDisplay";
import { formatEventTime } from "../../utils/eventTime";
import { fullName } from "../../utils/userDisplay";

// One row per member who has a place at an event.
export default function RegistrationsTable({ members }) {
    return(
        <div className="overflow-x-auto rounded-lg border border-[#E3DDD3] bg-white">
            <table className="w-full min-w-[680px] text-left text-sm">
                <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                    <tr>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Membership</th>
                        <th className="px-4 py-3 font-semibold">Registered on</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                    {members.length === 0 && (
                        <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-[#5A6072]">Nobody is registered.</td>
                        </tr>
                    )}
                    {members.map((member) => (
                        <tr key={member.userId}>
                            <td className="px-4 py-3">
                                <Link to={`/admin/members/${member.userId}`} className="font-semibold text-[#2B3F66] hover:underline">
                                    {fullName(member)}
                                </Link>
                            </td>
                            <td className="px-4 py-3 break-all">{member.email}</td>
                            <td className="px-4 py-3">{member.tier ? tierLabel(member.tier) : "None"}</td>
                            <td className="px-4 py-3 tabular-nums">{formatEventTime(member.registeredAt)}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
