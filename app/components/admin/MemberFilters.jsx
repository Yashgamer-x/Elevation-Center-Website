import { useEffect, useState } from "react";
import { INTEREST_OPTIONS, MEMBER_TYPE_OPTIONS, PERMISSION_OPTIONS, STATUS_OPTIONS, TIER_OPTIONS } from "../../utils/memberDisplay";

const SELECTS = [
    { name: "status", label: "Status", any: "Any status", options: STATUS_OPTIONS },
    { name: "tier", label: "Tier", any: "Any tier", options: TIER_OPTIONS },
    { name: "memberType", label: "Occupation", any: "Any occupation", options: MEMBER_TYPE_OPTIONS },
    { name: "option", label: "Interested in", any: "Anything", options: INTEREST_OPTIONS },
    { name: "permission", label: "Agreed to", any: "Any permission", options: PERMISSION_OPTIONS },
];

const NO_FILTERS = { status: "", tier: "", memberType: "", option: "", permission: "", search: "" };

// The list an admin works through: Ambassadors whose dues to record.
const QUICK_FILTERS = [
    { status: "PENDING_PAYMENT", label: "Waiting for payment" },
];

const selectClass ="rounded-lg border border-[#E3DDD3] bg-white px-3 py-2.5 text-sm text-[#1C2333] outline-none focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20";

// The filters above the member list. filters has a value for each name in NO_FILTERS. onChange receives only what changed, for example { status: "ACTIVE" };
// an empty string clears that filter.
export default function MemberFilters({ filters, onChange }) {
    const { status, search } = filters;
    // The search box only applies when submitted, so typing does not reload the list on every key.
    const [text, setText] = useState(search);
    useEffect(() => setText(search), [search]);

    const anyFilter = Object.values(filters).some(Boolean);

    return(
        <div className="mb-5 flex flex-col gap-3">
            <div className="flex flex-wrap items-end gap-3">
                {SELECTS.map(({ name, label, any, options }) => (
                    <div key={name} className="flex flex-col gap-1.5">
                        <label htmlFor={`${name}Filter`} className="text-xs font-semibold text-[#1C2333]">{label}</label>
                        <select
                            id={`${name}Filter`}
                            value={filters[name]}
                            onChange={(event) => onChange({ [name]: event.target.value })}
                            className={selectClass}
                        >
                            <option value="">{any}</option>
                            {options.map((option) => (
                                <option key={option.value} value={option.value}>{option.label}</option>
                            ))}
                        </select>
                    </div>
                ))}

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        onChange({ search: text.trim() });
                    }}
                    className="flex min-w-64 flex-1 items-end gap-2"
                >
                    <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                        <label htmlFor="memberSearch" className="text-xs font-semibold text-[#1C2333]">Name or email</label>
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
                        className="cursor-pointer rounded-lg bg-[#A8541F] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#8C4517]"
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
                                    ? "border-[#14213D] bg-[#14213D] text-white"
                                    : "border-[#E3DDD3] bg-white text-[#14213D] hover:border-[#14213D]"}`}
                        >
                            {quick.label}
                        </button>
                    );
                })}
                {anyFilter && (
                    <button
                        type="button"
                        onClick={() => onChange(NO_FILTERS)}
                        className="cursor-pointer text-[13px] font-semibold text-[#2B3F66] hover:underline"
                    >
                        Clear filters
                    </button>
                )}
            </div>
        </div>
    );
}
