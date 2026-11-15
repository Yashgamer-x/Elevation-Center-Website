import { isAdmin } from "./userDisplay";

const LOCKED_REASONS = {
    PENDING_VERIFICATION: "The toolkit opens once the program team approves your student membership.",
    PENDING_PAYMENT: "The toolkit opens once your membership dues are confirmed.",
    LAPSED: "Your membership has lapsed. The toolkit opens again when you renew.",
};

// Who may open the toolkit: accepted or paid members (an ACTIVE membership that has not run out) and admins.
// Returns { allowed, asAdmin, reason }; reason says why a member cannot open it yet.
export function toolkitAccess(user, membership) {
    if (isAdmin(user)) return { allowed: true, asAdmin: true, reason: "" };

    if (!membership) {
        return { allowed: false, asAdmin: false, reason: "The toolkit is for accepted members. Start your membership on your dashboard first." };
    }

    const runOut = membership.expiresAt && new Date(membership.expiresAt) < new Date();
    if (membership.status === "ACTIVE" && !runOut) return { allowed: true, asAdmin: false, reason: "" };

    return {
        allowed: false,
        asAdmin: false,
        reason: runOut ? LOCKED_REASONS.LAPSED : (LOCKED_REASONS[membership.status] ?? LOCKED_REASONS.LAPSED),
    };
}
