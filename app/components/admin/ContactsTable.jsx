import { Fragment } from "react";
import { Link } from "react-router";
import ContactRecordForm from "./ContactRecordForm";
import StatusPill from "./StatusPill";
import { formatContactDay, mailtoLink } from "../../utils/contactRecords";
import { interestLabels, memberTypeLabel, tierLabel } from "../../utils/memberDisplay";
import { fullName } from "../../utils/userDisplay";

// One row per member who agreed to be contacted. recordingId is the member whose "Record contact" form is open, or null:
// onRecord changes it, and onRecorded gets the contact once the form is saved.
export default function ContactsTable({ contacts, recordingId, onRecord, onRecorded }) {
    // The form is gone after it is saved or cancelled, so the keyboard goes back to the button that opened it.
    const focusRecordButton = (userId) => document.getElementById(`record-contact-${userId}`)?.focus();

    return(
        <div className="relative overflow-x-auto rounded-lg border border-[#E3DDD3] bg-white">
            <table className="w-full min-w-[960px] text-left text-sm">
                <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                    <tr>
                        <th scope="col" className="px-4 py-3 font-semibold">Name</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Occupation</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Interested in</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Membership</th>
                        <th scope="col" className="px-4 py-3 font-semibold">Last contacted</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                    {contacts.length === 0 && (
                        <tr>
                            <td colSpan={5} className="px-4 py-8 text-center text-[#5A6072]">No contacts match these filters.</td>
                        </tr>
                    )}
                    {contacts.map((contact) => (
                        <Fragment key={contact.userId}>
                            <tr className="align-top">
                                <th scope="row" className="max-w-xs px-4 py-3 break-words font-normal">
                                    <Link to={`/admin/members/${contact.userId}`} className="font-semibold text-[#2B3F66] hover:underline">
                                        {fullName(contact)}
                                    </Link>
                                    <span className="block text-[13px] text-[#5A6072]">{contact.email}</span>
                                </th>
                                <td className="max-w-56 px-4 py-3 break-words">
                                    {memberTypeLabel(contact.memberType)}
                                    <span className="block text-[13px] text-[#5A6072]">{contact.organization}</span>
                                </td>
                                <td className="px-4 py-3">
                                    {contact.options.length === 0
                                        ? <span className="text-[#5A6072]">Nothing checked</span>
                                        : <ul>{interestLabels(contact.options).map((label) => <li key={label}>{label}</li>)}</ul>}
                                </td>
                                <td className="px-4 py-3">
                                    {contact.tier && <span className="mb-1 block">{tierLabel(contact.tier)}</span>}
                                    <StatusPill membership={contact.tier && contact}/>
                                </td>
                                <td className="px-4 py-3">
                                    <span className="block whitespace-nowrap">
                                        {contact.lastContactedOn ? formatContactDay(contact.lastContactedOn) : "Never"}
                                    </span>
                                    <span className="flex gap-4 whitespace-nowrap">
                                        <a
                                            href={mailtoLink(contact.email)}
                                            aria-label={`Email ${fullName(contact)}`}
                                            className="py-1 text-[13px] font-semibold text-[#2B3F66] hover:underline"
                                        >
                                            Email
                                        </a>
                                        <button
                                            type="button"
                                            id={`record-contact-${contact.userId}`}
                                            onClick={() => onRecord(recordingId === contact.userId ? null : contact.userId)}
                                            aria-expanded={recordingId === contact.userId}
                                            aria-label={`Record contact with ${fullName(contact)}`}
                                            className="cursor-pointer py-1 text-[13px] font-semibold whitespace-nowrap text-[#2B3F66] hover:underline"
                                        >
                                            Record contact
                                        </button>
                                    </span>
                                </td>
                            </tr>
                            {recordingId === contact.userId && (
                                <tr className="bg-[#F7F3EC]">
                                    <td colSpan={5} className="px-4 py-4">
                                        {/* On a phone the table is wider than the screen; the form stays in view. */}
                                        <div className="sticky left-4 max-w-[calc(100vw-5.5rem)]">
                                            <ContactRecordForm
                                                userId={contact.userId}
                                                autoFocus
                                                onSaved={() => {
                                                    focusRecordButton(contact.userId);
                                                    onRecorded(contact);
                                                }}
                                                onCancel={() => {
                                                    focusRecordButton(contact.userId);
                                                    onRecord(null);
                                                }}
                                            />
                                        </div>
                                    </td>
                                </tr>
                            )}
                        </Fragment>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
