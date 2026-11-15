import { useEffect, useState } from "react";
import { STATUS_OPTIONS, TIER_OPTIONS } from "../../utils/memberDisplay";

// The two lists an admin works through: students to approve and Ambassadors whose dues to record.
const QUICK_FILTERS = [
    { status: "PENDING_VERIFICATION", label: "Students waiting for approval" },
    { status: "PENDING_PAYMENT", label: "Waiting for payment" },
];

const selectClass ="rounded-lg border border-[#D9DFE9] bg-white px-3 py-2.5 text-sm text-[#16233B] outline-none focus:border-[#13386B] focus:ring-2 focus:ring-[#13386B]/20";

// The filters above the member list. onChange receives only what changed, for example { status: "ACTIVE" };
// an empty string clears that filter.
export default function MemberFilters({ status, tier, search, onChange }) {
    // The search box only applies when submitted, so typing does not reload the list on every key.
    const [text, setText] = useState(search);
    useEffect(() => setText(search), [search]);

    const anyFilter = Boolean(status || tier || search);

    return(
        <div className="mb-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-end gap-3">
                <div className="flex flex-col gap-1.5">
                    <label htmlFor="statusFilter" className="text-xs font-semibold text-[#162338]">Status</label>
                    <select
                        id="statusFilter"
                        value={status}
                        onChange={(event) => onChange({ status: event.target.value })}
                        className={selectClass}
                    >
                        <option value="">Any status</option>
                        {STATUS_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                </div>

                <div className="flex flex-col gap-1.5">
                    <label htmlFor="tierFilter" className="text-xs font-semibold text-[#162338]">Tier</label>
                    <select
                        id="tierFilter"
                        value={tier}
                        onChange={(event) => onChange({ tier: event.target.value })}
                        className={selectClass}
                    >
                        <option value="">Any tier</option>
                        {TIER_OPTIONS.map((option) => (
                            <option key={option.value} value={option.value}>{option.label}</option>
                        ))}
                    </select>
                </div>

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        onChange({ search: text.trim() });
                    }}
                    className="flex min-w-0 flex-1 items-end gap-2"
                >
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <label htmlFor="memberSearch" className="text-xs font-semibold text-[#162338]">Name or email</label>
                        <input
                            id="memberSearch"
                            type="search"
                            value={text}
                            onChange={(event) => setText(event.target.value)}
                            placeholder="For example jane or @newhaven.edu"
                            className={`${selectClass} w-full min-w-0`}
                        />
                    </div>
                    <button
                        type="submit"
                        className="cursor-pointer rounded-lg bg-[#0B2545] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#133868]"
                    >
                        Search
                    </button>
                </form>
            </div>

            <div className="flex flex-wrap items-center gap-3">
                {QUICK_FILTERS.map((quick) => {
                    const pressed = status === quick.status;
                    return(
                        <button
                            key={quick.status}
                            type="button"
                            onClick={() => onChange({ status: pressed ? "" : quick.status, tier: "" })}
                            aria-pressed={pressed}
                            className={`cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] font-semibold
                                ${pressed
                                    ? "border-[#0B2545] bg-[#0B2545] text-white"
                                    : "border-[#D9DFE9] bg-white text-[#0B2545] hover:border-[#0B2545]"}`}
                        >
                            {quick.label}
                        </button>
                    );
                })}
                {anyFilter && (
                    <button
                        type="button"
                        onClick={() => onChange({ status: "", tier: "", search: "" })}
                        className="cursor-pointer text-[13px] font-semibold text-[#13386B] hover:underline"
                    >
                        Clear filters
                    </button>
                )}
            </div>
        </div>
    );
}
