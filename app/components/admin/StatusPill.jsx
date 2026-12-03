import { membershipStatusLabel } from "../../utils/memberDisplay";

const STYLES = {
    ACTIVE: "bg-[#e3f4ea] text-[#17703f]",
    PENDING_VERIFICATION: "bg-[#FBEBDD] text-[#8A3F12]",
    PENDING_PAYMENT: "bg-[#FBEBDD] text-[#8A3F12]",
    LAPSED: "bg-[#EFEAE2] text-[#5A6072]",
};

// A membership status at a glance. A member without a membership gets a plain "No membership".
export default function StatusPill({ membership }) {
    if (!membership) {
        return <span className="text-[13px] text-[#5A6072]">No membership</span>;
    }

    return(
        <span className={`inline-block rounded-full px-2.5 py-0.5 text-xs font-semibold ${STYLES[membership.status] ?? ""}`}>
            {membershipStatusLabel(membership.status)}
        </span>
    );
}
