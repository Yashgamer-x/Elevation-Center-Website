import { useEffect, useState } from "react";
import { Link, useLocation, useSearchParams } from "react-router";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import EventsTable from "../../components/admin/EventsTable";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import Pagination from "../../components/admin/Pagination";
import useCurrentUser from "../../auth/useCurrentUser";
import { listEvents } from "../../auth/adminApi";
import { isAdmin } from "../../utils/userDisplay";

export const meta = () => [{ title: "Manage events | Connecticut Manufacturing Ambassadors" }];

// The admin's Events page. The page number lives in the address (?page=2), as on the Members page.
export default function Events() {
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);
    const notice = useLocation().state?.notice; // set by the pages that create, change, cancel or delete an event

    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(0, Number.parseInt(searchParams.get("page") ?? "0", 10) || 0);

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [listError, setListError] = useState("");

    async function loadEvents() {
        setLoading(true);
        setListError("");
        try {
            setResult(await listEvents({ page }));
        } catch (apiError) {
            setListError(apiError.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (admin) loadEvents();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin, page]);

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
                        <div>
                            <h1 className="mb-1.5 text-3xl font-normal font-[Georgia] text-[#14213D]">Events</h1>
                            <p className="text-[#5A6072]">Every event, latest first. Open one to change, cancel or delete it, or its count to see who registered. Times are Connecticut time.</p>
                        </div>
                        <Link
                            to="/admin/events/new"
                            className="rounded-lg bg-[#A8541F] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#8C4517]"
                        >
                            New event
                        </Link>
                    </div>

                    {notice && (
                        <p role="status" className="mb-4 rounded-md border border-[#E3DDD3] border-l-[3px] border-l-[#17703f] bg-white px-4 py-3 text-sm break-words">
                            {notice}
                        </p>
                    )}
                    {listError && (
                        <div className="mb-4 flex items-center gap-4 text-sm">
                            <p role="alert" className="text-[#b3261e]">{listError}</p>
                            <button type="button" onClick={loadEvents} className="cursor-pointer font-semibold text-[#2B3F66] hover:underline">
                                Try again
                            </button>
                        </div>
                    )}

                    {!result && loading && <p role="status" className="text-sm text-[#5A6072]">Loading events...</p>}

                    {result && (
                        <div className={loading ? "opacity-60" : ""} aria-busy={loading}>
                            <EventsTable events={result.events}/>
                            <Pagination
                                page={result.page}
                                totalPages={result.totalPages}
                                total={result.totalEvents}
                                noun="event"
                                onPage={(next) => setSearchParams(next > 0 ? { page: String(next) } : {})}
                            />
                        </div>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
