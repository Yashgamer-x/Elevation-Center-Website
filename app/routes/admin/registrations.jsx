import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import Pagination from "../../components/admin/Pagination";
import RegistrationsTable from "../../components/admin/RegistrationsTable";
import useCurrentUser from "../../auth/useCurrentUser";
import { fetchEvent, listRegistrations } from "../../auth/adminApi";
import { registeredCount } from "../../utils/eventForm";
import { formatEventTime } from "../../utils/eventTime";
import { isAdmin } from "../../utils/userDisplay";

// Who registered for one event, for an admin. The page number lives in the address (?page=2), as on the Events page.
export default function Registrations() {
    const { eventId } = useParams();
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);

    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(0, Number.parseInt(searchParams.get("page") ?? "0", 10) || 0);

    const [result, setResult] = useState(null); // { event, registrations }
    const [loading, setLoading] = useState(false);
    const [listError, setListError] = useState("");

    async function load() {
        setLoading(true);
        setListError("");
        try {
            const [event, registrations] = await Promise.all([fetchEvent(eventId), listRegistrations(eventId, { page })]);
            setResult({ event, registrations });
        } catch (apiError) {
            setListError(apiError.message);
        } finally {
            setLoading(false);
        }
    }

    useEffect(() => {
        if (admin) load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin, eventId, page]);

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <Link to="/admin/events" className="mb-4 inline-block text-sm font-semibold text-[#2B3F66] hover:underline">
                        All events
                    </Link>
                    {listError && (
                        <div className="mb-4 flex items-center gap-4 text-sm">
                            <p role="alert" className="text-[#b3261e]">{listError}</p>
                            <button type="button" onClick={load} className="cursor-pointer font-semibold text-[#2B3F66] hover:underline">
                                Try again
                            </button>
                        </div>
                    )}
                    {!result && loading && <p className="text-sm text-[#5A6072]">Loading registrations...</p>}

                    {result && (
                        <div className={loading ? "opacity-60" : ""} aria-busy={loading}>
                            <h1 className="mb-1.5 text-3xl font-normal break-words font-[Georgia] text-[#14213D]">
                                Who registered for {result.event.title}
                            </h1>
                            <p className="mb-6 text-[#5A6072]">
                                <strong className="text-[#14213D]">{registeredCount(result.event)} places taken.</strong>{" "}
                                {result.event.cancelledAt
                                    ? "This event is cancelled. Nobody was emailed about it."
                                    : `Starts ${formatEventTime(result.event.startsAt)}, Connecticut time.`}{" "}
                                <Link to={`/admin/events/${eventId}`} className="font-semibold text-[#2B3F66] hover:underline">
                                    Open the event
                                </Link>
                            </p>
                            <RegistrationsTable members={result.registrations.members}/>
                            <Pagination
                                page={result.registrations.page}
                                totalPages={result.registrations.totalPages}
                                total={result.registrations.totalMembers}
                                noun="member"
                                onPage={(next) => setSearchParams(next > 0 ? { page: String(next) } : {})}
                            />
                        </div>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
