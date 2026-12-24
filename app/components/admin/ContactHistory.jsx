import { useEffect, useState } from "react";
import ContactRecordForm from "./ContactRecordForm";
import { deleteContactRecord, listContactRecords } from "../../auth/adminApi";
import { formatContactDay, methodLabel } from "../../utils/contactRecords";

const linkClass = "cursor-pointer text-[13px] font-semibold text-[#2B3F66] hover:underline disabled:cursor-not-allowed disabled:opacity-50";

// Every time the team contacted this member, latest first, with a form to add one. agreed is whether they may be contacted.
export default function ContactHistory({ userId, agreed }) {
    const [records, setRecords] = useState(null);
    const [error, setError] = useState("");
    const [adding, setAdding] = useState(false);
    const [confirmingId, setConfirmingId] = useState(null); // the record "Delete" was clicked on
    const [deleting, setDeleting] = useState(false);

    async function loadRecords() {
        setError("");
        try {
            setRecords(await listContactRecords(userId));
        } catch (apiError) {
            setError(apiError.message);
        }
    }

    useEffect(() => {
        if (agreed) loadRecords();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userId, agreed]);

    async function handleDelete(id) {
        setDeleting(true);
        setError("");
        try {
            await deleteContactRecord(userId, id);
            setConfirmingId(null);
            await loadRecords();
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setDeleting(false);
        }
    }

    return(
        <section className="mt-8">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-[15px] font-semibold text-[#14213D]">Contact history</h2>
                {agreed && !adding && (
                    <button type="button" onClick={() => setAdding(true)} className={linkClass}>Record a contact</button>
                )}
            </div>

            {!agreed && <p className="text-sm text-[#5A6072]">This member has not agreed to be contacted.</p>}
            {error && (
                <div className="mb-3 flex items-center gap-4 text-sm">
                    <p role="alert" className="text-[#b3261e]">{error}</p>
                    <button type="button" onClick={loadRecords} className={linkClass}>Try again</button>
                </div>
            )}

            {adding && (
                <div className="mb-4 rounded-lg border border-[#E3DDD3] bg-white px-5 py-4">
                    <ContactRecordForm
                        userId={userId}
                        onSaved={() => {
                            setAdding(false);
                            loadRecords();
                        }}
                        onCancel={() => setAdding(false)}
                    />
                </div>
            )}

            {records?.length === 0 && <p className="text-sm text-[#5A6072]">Nobody has recorded contacting this member yet.</p>}
            {records?.length > 0 && (
                <ul className="divide-y divide-[#E3DDD3] rounded-lg border border-[#E3DDD3] bg-white text-sm text-[#1C2333]">
                    {records.map((record) => (
                        <li key={record.id} className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2 px-4 py-3">
                            <div className="min-w-0 flex-1">
                                <p className="font-semibold">{formatContactDay(record.contactedOn)}, {methodLabel(record.method)}</p>
                                {record.note && <p className="mt-1 break-words whitespace-pre-line">{record.note}</p>}
                                <p className="mt-1 text-[13px] text-[#5A6072]">Recorded by {record.recordedBy ?? "a deleted account"}</p>
                            </div>
                            {confirmingId === record.id ? (
                                <div className="flex items-center gap-4">
                                    <button
                                        type="button"
                                        onClick={() => handleDelete(record.id)}
                                        disabled={deleting}
                                        className="cursor-pointer text-[13px] font-semibold text-[#b3261e] hover:underline disabled:opacity-50"
                                    >
                                        {deleting ? "Deleting..." : "Yes, delete"}
                                    </button>
                                    <button type="button" onClick={() => setConfirmingId(null)} disabled={deleting} className={linkClass}>Keep</button>
                                </div>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => setConfirmingId(record.id)}
                                    disabled={deleting}
                                    aria-label={`Delete the contact of ${formatContactDay(record.contactedOn)}`}
                                    className={linkClass}
                                >
                                    Delete
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}
