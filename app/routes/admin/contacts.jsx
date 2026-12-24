import { useEffect, useState } from "react";
import DashboardLayout from "../../components/dashboard/DashboardLayout";
import ContactsTable from "../../components/admin/ContactsTable";
import CopyEmails from "../../components/admin/CopyEmails";
import MemberFilters from "../../components/admin/MemberFilters";
import NotAnAdmin from "../../components/admin/NotAnAdmin";
import Pagination from "../../components/admin/Pagination";
import useCurrentUser from "../../auth/useCurrentUser";
import { listContacts } from "../../auth/adminApi";
import useListFilters from "../../utils/useListFilters";
import { fullName, isAdmin } from "../../utils/userDisplay";

export const meta = () => [{ title: "Contacts | Connecticut Manufacturing Ambassadors" }];

const FILTERS = ["option", "contacted", "memberType", "tier", "status", "search"];

// NAME is what the API does without a sort, so it stays out of the address.
const SORTS = [
    { value: "", label: "Last name" },
    { value: "NEWEST", label: "Newest member" },
    { value: "OCCUPATION", label: "Occupation" },
    { value: "ORGANIZATION", label: "Employer or school" },
    { value: "LONGEST_AGO", label: "Last contacted, longest ago first" },
    { value: "RECENTLY_CONTACTED", label: "Last contacted, most recent first" },
];

// The admin's Contacts page: the members the team may contact, and what about.
export default function Contacts() {
    const { user, error, reload } = useCurrentUser();
    const admin = isAdmin(user);

    const { filters: { sort, ...filters }, page, changeFilters, goToPage } = useListFilters([...FILTERS, "sort"]);

    const [result, setResult] = useState(null);
    const [loading, setLoading] = useState(false);
    const [listError, setListError] = useState("");
    const [attempt, setAttempt] = useState(0); // adding one loads the list again
    const [recordingId, setRecordingId] = useState(null);
    const [notice, setNotice] = useState("");

    useEffect(() => {
        if (!admin) return undefined;
        let current = true; // a slow answer to earlier filters must not replace a newer one
        setLoading(true);
        setListError("");
        setRecordingId(null);
        listContacts({ ...filters, sort, page })
            .then((contacts) => current && setResult(contacts))
            .catch((apiError) => current && setListError(apiError.message))
            .finally(() => current && setLoading(false));
        return () => { current = false; };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [admin, ...Object.values(filters), sort, page, attempt]);

    function handleRecord(userId) {
        setNotice("");
        setRecordingId(userId);
    }

    function handleRecorded(contact) {
        setNotice(`Recorded the contact with ${fullName(contact)}.`);
        setAttempt(attempt + 1);
    }

    return(
        <DashboardLayout user={user} error={error} onRetry={reload}>
            {user && !admin && <NotAnAdmin/>}

            {user && admin && (
                <>
                    <h1 className="mb-1.5 text-3xl font-normal font-[Georgia] text-[#14213D]">Contacts</h1>
                    <p className="mb-6 text-[#5A6072]">
                        Members who agreed to be contacted and introduced. We promised to contact them only about what they are interested in.
                    </p>

                    <MemberFilters
                        filters={filters}
                        onChange={changeFilters}
                        searchLabel="Name, email or organization"
                        searchHint="For example jane or Acme"
                    />

                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-center gap-2 text-sm">
                            <label htmlFor="contactSort" className="font-semibold text-[#1C2333]">Sort by</label>
                            <select
                                id="contactSort"
                                value={sort}
                                onChange={(event) => changeFilters({ sort: event.target.value })}
                                className="rounded-lg border border-[#7D7668] bg-white px-3 py-2 text-sm text-[#1C2333] outline-none focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20"
                            >
                                {SORTS.map(({ value, label }) => <option key={value} value={value}>{label}</option>)}
                            </select>
                        </div>
                        {result && !loading && !listError && (
                            <CopyEmails key={JSON.stringify(filters)} filters={filters} total={result.totalContacts}/>
                        )}
                    </div>

                    {notice && (
                        <p role="status" className="mb-4 rounded-md border border-[#E3DDD3] border-l-[3px] border-l-[#17703f] bg-white px-4 py-3 text-sm break-words">
                            {notice}
                        </p>
                    )}
                    {listError && (
                        <div className="mb-4 flex items-center gap-4 text-sm">
                            <p role="alert" className="text-[#b3261e]">{listError}</p>
                            <button
                                type="button"
                                onClick={() => setAttempt(attempt + 1)}
                                className="cursor-pointer font-semibold text-[#2B3F66] hover:underline"
                            >
                                Try again
                            </button>
                        </div>
                    )}

                    {!result && loading && <p role="status" className="text-sm text-[#5A6072]">Loading contacts...</p>}

                    {result && (
                        <div className={loading ? "opacity-60" : ""} aria-busy={loading}>
                            <ContactsTable
                                contacts={result.contacts}
                                recordingId={recordingId}
                                onRecord={handleRecord}
                                onRecorded={handleRecorded}
                            />
                            <Pagination
                                page={result.page}
                                totalPages={result.totalPages}
                                total={result.totalContacts}
                                noun="contact"
                                onPage={goToPage}
                            />
                        </div>
                    )}
                </>
            )}
        </DashboardLayout>
    );
}
