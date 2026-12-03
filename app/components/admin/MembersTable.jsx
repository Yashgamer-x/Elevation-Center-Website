import { Link } from "react-router";
import StatusPill from "./StatusPill";
import { isAwaitingApproval, isAwaitingPayment, tierLabel } from "../../utils/memberDisplay";
import { fullName } from "../../utils/userDisplay";

const formatDay = (value) => (value ? new Date(value).toLocaleDateString() : "");

const actionClass = "cursor-pointer rounded-md bg-[#17703f] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#125a32] disabled:cursor-not-allowed disabled:opacity-50";

// One row per member. Students waiting for verification get an Approve button right in the list, and
// Ambassadors waiting for payment a Mark paid button. busyId is the member an action is running for.
export default function MembersTable({ members, onApprove, onMarkPaid, busyId }) {
    return(
        <div className="overflow-x-auto rounded-lg border border-[#E3DDD3] bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                    <tr>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Tier</th>
                        <th className="px-4 py-3 font-semibold">Status</th>
                        <th className="px-4 py-3 font-semibold">Organization</th>
                        <th className="px-4 py-3 font-semibold">Registered</th>
                        <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                    {members.length === 0 && (
                        <tr>
                            <td colSpan={7} className="px-4 py-8 text-center text-[#5A6072]">
                                No members match these filters.
                            </td>
                        </tr>
                    )}
                    {members.map((member) => (
                        <tr key={member.userId}>
                            <td className="px-4 py-3">
                                <Link
                                    to={`/admin/members/${member.userId}`}
                                    className="font-semibold text-[#2B3F66] hover:underline"
                                >
                                    {fullName(member)}
                                </Link>
                                {member.role === "ADMIN" && (
                                    <span className="ml-2 rounded bg-[#14213D] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                        Admin
                                    </span>
                                )}
                            </td>
                            <td className="px-4 py-3 break-all">{member.email}</td>
                            <td className="px-4 py-3">{member.membership ? tierLabel(member.membership.tier) : ""}</td>
                            <td className="px-4 py-3"><StatusPill membership={member.membership}/></td>
                            <td className="px-4 py-3">{member.organization ?? ""}</td>
                            <td className="px-4 py-3 tabular-nums">{formatDay(member.registeredAt)}</td>
                            <td className="px-4 py-3 text-right">
                                {isAwaitingApproval(member.membership) && (
                                    <button
                                        type="button"
                                        onClick={() => onApprove(member)}
                                        disabled={busyId !== null}
                                        className={actionClass}
                                    >
                                        {busyId === member.userId ? "Approving..." : "Approve"}
                                    </button>
                                )}
                                {isAwaitingPayment(member.membership) && (
                                    <button
                                        type="button"
                                        onClick={() => onMarkPaid(member)}
                                        disabled={busyId !== null}
                                        className={actionClass}
                                    >
                                        {busyId === member.userId ? "Saving..." : "Mark paid"}
                                    </button>
                                )}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
