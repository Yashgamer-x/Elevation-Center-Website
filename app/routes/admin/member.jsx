import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import InfoCard, { InfoRow } from "../../components/dashboard/InfoCard";
import MembershipCard from "../../components/dashboard/MembershipCard";
import ProfileCard from "../../components/dashboard/ProfileCard";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import StatusPill from "../../components/admin/StatusPill";
import useCurrentUser from "../../auth/useCurrentUser";
import { approveStudent, fetchMember } from "../../auth/adminApi";
import { isAwaitingApproval, tierLabel } from "../../utils/memberDisplay";
import { accountStatus, formatDate, fullName, isAdmin } from "../../utils/userDisplay";

const formatDay = (value) => (value ? new Date(value).toLocaleDateString() : "");

// One member, for an admin: the account, the current membership with an Approve button for a waiting
// student, the profile, and every membership they have had.
export default function Member() {
    const { userId } = useParams();
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);

    const [member, setMember] = useState(null);
    const [memberError, setMemberError] = useState("");
    const [approving, setApproving] = useState(false);
    const [approveError, setApproveError] = useState("");
    const [notice, setNotice] = useState("");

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

    async function handleApprove() {
        setApproving(true);
        setApproveError("");
        setNotice("");
        try {
            const membership = await approveStudent(userId);
            setNotice(`Approved. The membership is active until ${formatDate(membership.expiresAt)}.`);
            await loadMember();
        } catch (apiError) {
            setApproveError(apiError.message);
        } finally {
            setApproving(false);
        }
    }

    const current = member?.memberships?.[0] ?? null;

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <Link to="/admin/members" className="mb-4 inline-block text-sm text-[#13386B] hover:underline">
                        &larr; Back to members
                    </Link>

                    {memberError && (
                        <p role="alert" className="text-sm text-[#b3261e]">{memberError}</p>
                    )}

                    {member && (
                        <>
                            <h1 className="mb-1 text-3xl font-normal font-[Georgia] text-[#0B2545]">
                                {fullName(member)}
                            </h1>
                            <p className="mb-6 break-all text-[#5D6B82]">{member.email}</p>

                            {isAwaitingApproval(current) && (
                                <section className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-lg border border-[#D9DFE9] border-l-[3px] border-l-[#E8A200] bg-white px-5 py-4">
                                    <div>
                                        <h2 className="text-[15px] font-semibold text-[#0B2545]">Waiting for approval</h2>
                                        <p className="text-sm text-[#5D6B82]">
                                            Approving starts the student membership today. It renews in 12 months.
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={handleApprove}
                                        disabled={approving}
                                        className="cursor-pointer rounded-lg bg-[#17703f] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#125a32] disabled:cursor-not-allowed disabled:opacity-50"
                                    >
                                        {approving ? "Approving..." : "Approve student"}
                                    </button>
                                </section>
                            )}

                            {notice && (
                                <p role="status" className="mb-6 rounded-md border border-[#D9DFE9] border-l-[3px] border-l-[#17703f] bg-white px-4 py-3 text-sm">
                                    {notice}
                                </p>
                            )}
                            {approveError && (
                                <p role="alert" className="mb-6 text-sm text-[#b3261e]">{approveError}</p>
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
                                    <h2 className="mb-3 text-[15px] font-semibold text-[#0B2545]">Membership history</h2>
                                    <div className="overflow-x-auto rounded-lg border border-[#D9DFE9] bg-white">
                                        <table className="w-full min-w-[640px] text-left text-sm">
                                            <thead className="bg-[#F5F7FA] text-[11px] uppercase tracking-[0.08em] text-[#5D6B82]">
                                                <tr>
                                                    <th className="px-4 py-3 font-semibold">Tier</th>
                                                    <th className="px-4 py-3 font-semibold">Status</th>
                                                    <th className="px-4 py-3 font-semibold">Started</th>
                                                    <th className="px-4 py-3 font-semibold">Renews</th>
                                                    <th className="px-4 py-3 font-semibold">Paid</th>
                                                    <th className="px-4 py-3 font-semibold">Created</th>
                                                </tr>
                                            </thead>
                                            <tbody className="divide-y divide-[#D9DFE9] text-[#16233B]">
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
