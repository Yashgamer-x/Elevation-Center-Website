import { Link } from "react-router";
import StatusPill from "./StatusPill";
import { interestLabels, memberTypeLabel, tierLabel } from "../../utils/memberDisplay";
import { fullName } from "../../utils/userDisplay";

// One row per member who agreed to be contacted.
export default function ContactsTable({ contacts }) {
    return(
        <div className="relative overflow-x-auto rounded-lg border border-[#E3DDD3] bg-white">
            <table className="w-full min-w-[820px] text-left text-sm">
                <thead className="bg-[#F7F3EC] text-[11px] uppercase tracking-[0.08em] text-[#5A6072]">
                    <tr>
                        <th className="px-4 py-3 font-semibold">Name</th>
                        <th className="px-4 py-3 font-semibold">Occupation</th>
                        <th className="px-4 py-3 font-semibold">Interested in</th>
                        <th className="px-4 py-3 font-semibold">Membership</th>
                    </tr>
                </thead>
                <tbody className="divide-y divide-[#E3DDD3] text-[#1C2333]">
                    {contacts.length === 0 && (
                        <tr>
                            <td colSpan={4} className="px-4 py-8 text-center text-[#5A6072]">No contacts match these filters.</td>
                        </tr>
                    )}
                    {contacts.map((contact) => (
                        <tr key={contact.userId} className="align-top">
                            <td className="max-w-xs px-4 py-3 break-words">
                                <Link to={`/admin/members/${contact.userId}`} className="font-semibold text-[#2B3F66] hover:underline">
                                    {fullName(contact)}
                                </Link>
                                <span className="block text-[13px] text-[#5A6072]">{contact.email}</span>
                            </td>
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
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
