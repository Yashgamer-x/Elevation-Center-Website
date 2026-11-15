import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import MemberFilters from "../../components/admin/MemberFilters";
import MembersTable from "../../components/admin/MembersTable";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import Pagination from "../../components/admin/Pagination";
import useCurrentUser from "../../auth/useCurrentUser";
import { approveStudent, listMembers } from "../../auth/adminApi";
import { formatDate, fullName, isAdmin } from "../../utils/userDisplay";

// The admin's Members page. The filters and the page number live in the address (?status=...&page=2),
// so a refresh or the back button keeps them.
export default function Members() {
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);

    const [searchParams, setSearchParams] = useSearchParams();
    const status = searchParams.get("status") ?? "";
    const tier = searchParams.get("tier") ?? "";
    const search = searchParams.get("search") ?? "";
    const page = Math.max(0, Number.parseInt(searchParams.get("page") ?? "0", 10) || 0);

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [listError, setListError] = useState("");
    const [approvingId, setApprovingId] = useState(null);
    const [notice, setNotice] = useState("");

    async function loadMembers() {
        setLoading(true);
        setListError("");
        try {
            setResult(await listMembers({ status, tier, search, page }));
        } catch (apiError) {
            setListError(apiError.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (admin) loadMembers();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin, status, tier, search, page]);

    // Any filter change starts again from the first page.
    function changeFilters(changes) {
        const next = new URLSearchParams(searchParams);
        for (const [name, value] of Object.entries(changes)) {
            if (value) next.set(name, value);
            else next.delete(name);
        }
        next.delete("page");
        setNotice("");
        setSearchParams(next, { replace: true });
    }

    function goToPage(nextPage) {
        const next = new URLSearchParams(searchParams);
        if (nextPage > 0) next.set("page", String(nextPage));
        else next.delete("page");
        setSearchParams(next);
    }

    async function handleApprove(member) {
        setApprovingId(member.userId);
        setNotice("");
        setListError("");
        try {
            const membership = await approveStudent(member.userId);
            setNotice(`Approved ${fullName(member)}. Their membership is active until ${formatDate(membership.expiresAt)}.`);
            await loadMembers();
        } catch (apiError) {
            setListError(apiError.message);
        } finally {
            setApprovingId(null);
        }
    }

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <h1 className="mb-1.5 text-3xl font-normal font-[Georgia] text-[#0B2545]">Members</h1>
                    <p className="mb-6 text-[#5D6B82]">
                        Everyone with an Elevation Center account. Open a member to see their details.
                    </p>

                    <MemberFilters status={status} tier={tier} search={search} onChange={changeFilters}/>

                    {notice && (
                        <p role="status" className="mb-4 rounded-md border border-[#D9DFE9] border-l-[3px] border-l-[#17703f] bg-white px-4 py-3 text-sm">
                            {notice}
                        </p>
                    )}
                    {listError && (
                        <p role="alert" className="mb-4 text-sm text-[#b3261e]">{listError}</p>
                    )}

                    {!result && loading && <p className="text-sm text-[#5D6B82]">Loading members...</p>}

                    {result && (
                        <div className={loading ? "opacity-60" : ""} aria-busy={loading}>
                            <MembersTable
                                members={result.members}
                                onApprove={handleApprove}
                                approvingId={approvingId}
                            />
                            <Pagination
                                page={result.page}
                                totalPages={result.totalPages}
                                totalMembers={result.totalMembers}
                                onPage={goToPage}
                            />
                        </div>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
