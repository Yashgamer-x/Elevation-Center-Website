import { isAdmin } from "./userDisplay";

const LOCKED_REASONS = {
    PENDING_PAYMENT: "The toolkit opens once your membership dues are confirmed.",
    LAPSED: "Your membership has lapsed. The toolkit opens again when you renew.",
};

// Who may open the toolkit: Ambassadors and Ambassadors Plus with an ACTIVE membership that has not run out, and admins.
// Returns { allowed, asAdmin, reason }; reason says why a member cannot open it yet.
export function toolkitAccess(user, membership) {
    if (isAdmin(user)) return { allowed: true, asAdmin: true, reason: "" };

    if (!membership) {
        return { allowed: false, asAdmin: false, reason: "The toolkit is for accepted members. Choose a membership on your dashboard first." };
    }

    if (membership.tier === "FREE") {
        return { allowed: false, asAdmin: false, reason: "The toolkit comes with an Ambassador or Ambassador Plus membership. Upgrade on your dashboard to open it." };
    }

    const runOut = membership.expiresAt && new Date(membership.expiresAt) < new Date();
    if (membership.status === "ACTIVE" && !runOut) return { allowed: true, asAdmin: false, reason: "" };

    return {
        allowed: false,
        asAdmin: false,
        reason: runOut ? LOCKED_REASONS.LAPSED : (LOCKED_REASONS[membership.status] ?? LOCKED_REASONS.LAPSED),
    };
}
