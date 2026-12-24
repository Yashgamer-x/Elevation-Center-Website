import { useEffect, useState } from "react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import MemberFilters from "../../components/admin/MemberFilters";
import MembersTable from "../../components/admin/MembersTable";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import Pagination from "../../components/admin/Pagination";
import useCurrentUser from "../../auth/useCurrentUser";
import { listMembers, markDuesPaid } from "../../auth/adminApi";
import useListFilters from "../../utils/useListFilters";
import { formatDate, fullName, isAdmin } from "../../utils/userDisplay";

export const meta = () => [{ title: "Members | Connecticut Manufacturing Ambassadors" }];

const FILTERS = ["status", "tier", "memberType", "option", "permission", "search"];

// The admin's Members page.
export default function Members() {
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);

    const { filters, page, changeFilters, goToPage } = useListFilters(FILTERS);

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [listError, setListError] = useState("");
    const [busyId, setBusyId] = useState(null);
    const [notice, setNotice] = useState("");

    async function loadMembers() {
        setLoading(true);
        setListError("");
        try {
            setResult(await listMembers({ ...filters, page }));
        } catch (apiError) {
            setListError(apiError.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (admin) loadMembers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin, ...Object.values(filters), page]);

    function handleFilters(changes) {
        setNotice("");
        changeFilters(changes);
    }

    // Runs one row action (mark dues paid), then shows the result and reloads the list.
    async function runAction(member, action, describe) {
        setBusyId(member.userId);
        setNotice("");
        setListError("");
        try {
            const membership = await action(member.userId);
            setNotice(describe(membership));
            await loadMembers();
            // The Mark paid button is gone now, so the keyboard continues at the member's name.
            document.getElementById(`member-${member.userId}`)?.focus();
        } catch (apiError) {
            setListError(apiError.message);
        } finally {
            setBusyId(null);
        }
    }

    const handleMarkPaid = (member) => runAction(member, markDuesPaid, (membership) =>
        `Marked ${fullName(member)} as paid. Their membership is active until ${formatDate(membership.expiresAt)}.`);

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <h1 className="mb-1.5 text-3xl font-normal font-[Georgia] text-[#14213D]">Members</h1>
                    <p className="mb-6 text-[#5A6072]">
                        Everyone with an Elevation Center account. Open a member to see their details.
                    </p>

                    <MemberFilters filters={filters} onChange={handleFilters} withQuickFilters/>

                    {notice && (
                        <p role="status" className="mb-4 rounded-md border border-[#E3DDD3] border-l-[3px] border-l-[#17703f] bg-white px-4 py-3 text-sm">
                            {notice}
                        </p>
                    )}
                    {listError && (
                        <p role="alert" className="mb-4 text-sm text-[#b3261e]">{listError}</p>
                    )}

                    {!result && loading && <p role="status" className="text-sm text-[#5A6072]">Loading members...</p>}

                    {result && (
                        <div className={loading ? "opacity-60" : ""} aria-busy={loading}>
                            <MembersTable
                                members={result.members}
                                onMarkPaid={handleMarkPaid}
                                busyId={busyId}
                            />
                            <Pagination
                                page={result.page}
                                totalPages={result.totalPages}
                                total={result.totalMembers}
                                noun="member"
                                onPage={goToPage}
                            />
                        </div>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
