import { membershipStatusLabel } from "../../utils/memberDisplay";

const STYLES = {
    ACTIVE: "bg-[#e3f4ea] text-[#17703f]",
    PENDING_VERIFICATION: "bg-[#fff4d6] text-[#7a4f00]",
    PENDING_PAYMENT: "bg-[#fff4d6] text-[#7a4f00]",
    LAPSED: "bg-[#eef1f5] text-[#5D6B82]",
};

// A membership status at a glance. A member without a membership gets a plain "No membership".
export default function StatusPill({ membership }) {
    if (!membership) {
        return <span className="text-[13px] text-[#5D6B82]">No membership</span>;
    }

    return(
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[membership.status] ?? ""}`}>
            {membershipStatusLabel(membership.status)}
        </span>
    );
}
