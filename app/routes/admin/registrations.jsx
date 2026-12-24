import { useEffect, useState } from "react";
import { Link, useParams, useSearchParams } from "react-router";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import Pagination from "../../components/admin/Pagination";
import RegistrationsTable from "../../components/admin/RegistrationsTable";
import useCurrentUser from "../../auth/useCurrentUser";
import { fetchEvent, listRegistrations, setAttendance } from "../../auth/adminApi";
import { registeredCount } from "../../utils/eventForm";
import { formatEventTime } from "../../utils/eventTime";
import { fullName, isAdmin } from "../../utils/userDisplay";

export const meta = () => [{ title: "Event registrations | Connecticut Manufacturing Ambassadors" }];

// Finds one person in the list. It only applies when submitted, so typing does not reload the list on every key.
function SearchBox({ search, onSearch }) {
    const [text, setText] = useState(search);
    useEffect(() => setText(search), [search]);

    return(
        <form
            onSubmit={(event) => {
                event.preventDefault();
                onSearch(text.trim());
            }}
            className="mb-4 flex max-w-xl flex-wrap items-end gap-2"
        >
            <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                <label htmlFor="registrationSearch" className="text-xs font-semibold text-[#1C2333]">Name or email</label>
                <input
                    id="registrationSearch"
                    type="search"
                    value={text}
                    onChange={(event) => setText(event.target.value)}
                    className="w-full min-w-0 rounded-lg border border-[#7D7668] bg-white px-3 py-2.5 text-base text-[#1C2333] outline-none focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20"
                />
            </div>
            <button
                type="submit"
                className="cursor-pointer rounded-lg bg-[#A8541F] px-4 py-2.5 text-base font-semibold text-white hover:bg-[#8C4517]"
            >
                Search
            </button>
            {search && (
                <button
                    type="button"
                    onClick={() => onSearch("")}
                    className="cursor-pointer px-1 py-2.5 text-sm font-semibold text-[#2B3F66] hover:underline"
                >
                    Show everyone
                </button>
            )}
        </form>
    );
}

// Who registered for one event, for an admin, and on the day of the event the check-in at the door. The search and the
// page number live in the address (?search=lopez&page=2), as on the Members page.
export default function Registrations() {
    const { eventId } = useParams();
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);

    const [searchParams, setSearchParams] = useSearchParams();
    const page = Math.max(0, Number.parseInt(searchParams.get("page") ?? "0", 10) || 0);
    const search = searchParams.get("search") ?? "";

    const [result, setResult] = useState(null); // { event, registrations }
    const [loading, setLoading] = useState(false);
    const [listError, setListError] = useState("");
    const [busyId, setBusyId] = useState(null);

    async function load() {
        setLoading(true);
        setListError("");
        try {
            const [event, registrations] = await Promise.all([fetchEvent(eventId), listRegistrations(eventId, { search, page })]);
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
    }, [admin, eventId, search, page]);

    function show(nextSearch, nextPage) {
        const next = {};
        if (nextSearch) next.search = nextSearch;
        if (nextPage > 0) next.page = String(nextPage);
        setSearchParams(next);
    }

    // The list is loaded again each time, so the counts include what others at the door have done.
    async function handleCheckIn(member, attended) {
        setBusyId(member.userId);
        let failure = "";
        try {
            await setAttendance(eventId, member.userId, attended);
        } catch (apiError) {
            failure = `${fullName(member)}: ${apiError.message}`;
        }
        await load();
        if (failure) setListError(failure);
        setBusyId(null);
    }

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
                    {!result && loading && <p role="status" className="text-sm text-[#5A6072]">Loading registrations...</p>}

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
                                <Link to={`/admin/events/${eventId}`} className="font-semibold text-[#2B3F66] underline">
                                    Open the event
                                </Link>
                            </p>
                            {result.registrations.checkInOpen && (
                                <p role="status" className="mb-4 rounded-md border border-[#E3DDD3] border-l-[3px] border-l-[#17703f] bg-white px-4 py-3">
                                    <strong>{result.registrations.attended} of {result.event.registered} checked in.</strong>
                                </p>
                            )}
                            {!result.registrations.checkInOpen && !result.event.cancelledAt && (
                                <p className="mb-4 text-sm text-[#5A6072]">You can check members in here on the day of the event.</p>
                            )}
                            <SearchBox search={search} onSearch={(text) => show(text, 0)}/>
                            <RegistrationsTable
                                members={result.registrations.members}
                                checkInOpen={result.registrations.checkInOpen}
                                busyId={busyId}
                                onCheckIn={handleCheckIn}
                                emptyText={search ? "Nobody on this list matches your search." : "Nobody is registered."}
                            />
                            <Pagination
                                page={result.registrations.page}
                                totalPages={result.registrations.totalPages}
                                total={result.registrations.totalMembers}
                                noun="member"
                                onPage={(next) => show(search, next)}
                            />
                        </div>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
