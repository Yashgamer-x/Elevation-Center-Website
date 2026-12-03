import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import Icon from "../../components/Icon";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import InfoCard, { InfoRow } from "../../components/dashboard/InfoCard";
import MembershipCard from "../../components/dashboard/MembershipCard";
import ProfileCard from "../../components/dashboard/ProfileCard";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import StatusPill from "../../components/admin/StatusPill";
import useCurrentUser from "../../auth/useCurrentUser";
import { approveStudent, fetchMember, markDuesPaid, markDuesUnpaid } from "../../auth/adminApi";
import { isAwaitingApproval, isAwaitingPayment, isPaidAmbassador, tierLabel } from "../../utils/memberDisplay";
import { accountStatus, formatDate, fullName, isAdmin } from "../../utils/userDisplay";

const formatDay = (value) => (value ? new Date(value).toLocaleDateString() : "");

// The highlighted box for the one thing an admin can do next with this membership.
function ActionPanel({ title, text, label, busyLabel, onClick, busy }) {
    return(
        <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E3DDD3] border-l-[3px] border-l-[#B87333] bg-white px-5 py-4">
            <div className="max-w-xl">
                <h2 className="text-[15px] font-semibold text-[#14213D]">{title}</h2>
                <p className="text-sm text-[#5A6072]">{text}</p>
            </div>
            <button
                type="button"
                onClick={onClick}
                disabled={busy}
                className="cursor-pointer rounded-lg bg-[#17703f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125a32] disabled:cursor-not-allowed disabled:opacity-50"
            >
                {busy ? busyLabel : label}
            </button>
        </section>
    );
}

// One member, for an admin: the account, the current membership with an Approve button for a waiting
// student, the profile, and every membership they have had.
export default function Member() {
    const { userId } = useParams();
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);

    const [member, setMember] = useState(null);
    const [memberError, setMemberError] = useState("");
    const [busy, setBusy] = useState(false);
    const [actionError, setActionError] = useState("");
    const [notice, setNotice] = useState("");
    const [confirmingUnpaid, setConfirmingUnpaid] = useState(false);

    async function loadMember() {
        setMemberError("");
        try {
            setMember(await fetchMember(userId));
        } catch (apiError) {
            setMember(null);
            setMemberError(apiError.message);
        }
    }

    useEffect(() => {
        if (admin) loadMember();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin, userId]);

    // Runs one membership action, then shows what changed and reloads the member.
    async function runAction(action, describe) {
        setBusy(true);
        setActionError("");
        setNotice("");
        try {
            const membership = await action(userId);
            setNotice(describe(membership));
            setConfirmingUnpaid(false);
            await loadMember();
        } catch (apiError) {
            setActionError(apiError.message);
        } finally {
            setBusy(false);
        }
    }

    const handleApprove = () => runAction(approveStudent, (membership) =>
        `Approved. The membership is active until ${formatDate(membership.expiresAt)}.`);
    const handleMarkPaid = () => runAction(markDuesPaid, (membership) =>
        `Marked as paid. The membership is active until ${formatDate(membership.expiresAt)}.`);
    const handleMarkUnpaid = () => runAction(markDuesUnpaid, () =>
        "Marked as unpaid. The membership is waiting for payment again.");

    const current = member?.memberships?.[0] ?? null;

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <Link to="/admin/members" className="mb-4 inline-flex items-center gap-1 text-sm text-[#2B3F66] hover:underline">
                        <Icon name="arrow_back" size={16}/>
                        Back to members
                    </Link>

                    {memberError && (
                        <p role="alert" className="text-sm text-[#b3261e]">{memberError}</p>
                    )}

                    {member && (
                        <>
                            <h1 className="mb-1 text-3xl font-normal font-[Georgia] text-[#14213D]">
                                {fullName(member)}
                            </h1>
                            <p className="mb-6 break-all text-[#5A6072]">{member.email}</p>

                            {isAwaitingApproval(current) && (
                                <ActionPanel
                                    title="Waiting for approval"
                                    text="Student memberships are free. Approving starts the membership today, and it renews in 12 months."
                                    label="Approve student"
                                    busyLabel="Approving..."
                                    onClick={handleApprove}
                                    busy={busy}
                                />
                            )}

                            {isAwaitingPayment(current) && (
                                <ActionPanel
                                    title="Waiting for payment"
                                    text="Mark the dues as paid once the payment has arrived. The membership then starts today, renews in 12 months, and opens the toolkit."
                                    label="Mark paid"
                                    busyLabel="Saving..."
                                    onClick={handleMarkPaid}
                                    busy={busy}
                                />
                            )}

                            {isPaidAmbassador(current) && (
                                <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#E3DDD3] bg-white px-5 py-4">
                                    <div>
                                        <h2 className="text-[15px] font-semibold text-[#14213D]">Dues paid</h2>
                                        <p className="text-sm text-[#5A6072]">
                                            Marked paid on {formatDate(current.paidAt)}.
                                            {confirmingUnpaid && " Marking unpaid takes the membership back to waiting for payment and closes the toolkit for this member."}
                                        </p>
                                    </div>
                                    {confirmingUnpaid ? (
                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={handleMarkUnpaid}
                                                disabled={busy}
                                                className="cursor-pointer rounded-lg bg-[#b3261e] px-4 py-2 text-sm font-semibold text-white hover:bg-[#8f1f19] disabled:cursor-not-allowed disabled:opacity-50"
                                            >
                                                {busy ? "Saving..." : "Yes, mark unpaid"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => setConfirmingUnpaid(false)}
                                                disabled={busy}
                                                className="cursor-pointer rounded-lg border border-[#14213D] bg-white px-4 py-2 text-sm font-semibold text-[#14213D] disabled:opacity-50"
                                            >
                                                Cancel
                                            </button>
                                        </div>
                                    ) : (
                                        <button
                                            type="button"
                                            onClick={() => setConfirmingUnpaid(true)}
                                            className="cursor-pointer rounded-lg border border-[#b3261e] px-4 py-2 text-sm font-semibold text-[#b3261e] hover:bg-[#b3261e]/5"
                                        >
                                            Mark unpaid
                                        </button>
                                    )}
                                </section>
                            )}

                            {notice && (
                                <p role="status" className="mb-6 rounded-md border border-[#E3DDD3] border-l-[3px] border-l-[#17703f] bg-white px-4 py-3 text-sm">
                                    {notice}
                                </p>
                            )}
                            {actionError && (
                                <p role="alert" className="mb-6 text-sm text-[#b3261e]">{actionError}</p>
                            )}

                            <div className="grid gap-5 md:grid-cols-2">
                                <InfoCard title="Account">
                                    <InfoRow label="Email" value={member.email}/>
                                    <InfoRow label="Role" value={member.role === "ADMIN" ? "Administrator" : "Member"}/>
                                    <InfoRow label="Account" value={accountStatus(member)}/>
                                    <InfoRow label="Registered" value={formatDate(member.createdAt)}/>
                                    <InfoRow label="Last updated" value={formatDate(member.updatedAt)}/>
                                </InfoCard>

                                <MembershipCard
                                    membership={current}
                                    title="Current membership"
                                    emptyText="This member has not started a membership."
                                />

                                <ProfileCard
                                    profile={member.profile}
                                    title="Member profile"
                                    emptyText="This member has not filled in their details."
                                />
                            </div>

                            {member.memberships.length > 0 && (
                                <section className="mt-8">
                                    <h2 className="mb-3 text-[15px] font-semibold text-[#14213D]">Membership history</h2>
                                    <div className="overflow-x-auto rounded-lg border border-[#E3DDD3] bg-white">
                                        <table className="w-full min-w-[640px] text-left text-sm">
                                            <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                                                <tr>
                                                    <th className="px-4 py-3 font-semibold">Tier</th>
                                                    <th className="px-4 py-3 font-semibold">Status</th>
                                                    <th className="px-4 py-3 font-semibold">Started</th>
                                                    <th className="px-4 py-3 font-semibold">Renews</th>
                                                    <th className="px-4 py-3 font-semibold">Paid</th>
                                                    <th className="px-4 py-3 font-semibold">Created</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                                                {member.memberships.map((membership) => (
                                                    <tr key={membership.id}>
                                                        <td className="px-4 py-3">{tierLabel(membership.tier)}</td>
                                                        <td className="px-4 py-3"><StatusPill membership={membership}/></td>
                                                        <td className="px-4 py-3 tabular-nums">{formatDay(membership.startedAt)}</td>
                                                        <td className="px-4 py-3 tabular-nums">{formatDay(membership.expiresAt)}</td>
                                                        <td className="px-4 py-3 tabular-nums">{formatDay(membership.paidAt)}</td>
                                                        <td className="px-4 py-3 tabular-nums">{formatDay(membership.createdAt)}</td>
                                                    </tr>
                                                ))}
                                            </tbody>
                                        </table>
                                    </div>
                                </section>
                            )}
                        </>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
