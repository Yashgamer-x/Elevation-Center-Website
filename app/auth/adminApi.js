import { authRequest } from "./session";

// Admin-only calls (/api/v1/admin/**). A signed-in member who is not an admin gets a 403.

// GET /api/v1/admin/members. Every filter is optional; the server keeps size between 1 and 100.
// Returns { members, page, size, totalMembers, totalPages }.
export function listMembers({ status, tier, search, page = 0, size = 20 } = {}) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (tier) params.set("tier", tier);
    if (search?.trim()) params.set("search", search.trim());
    params.set("page", String(page));
    params.set("size", String(size));

    return authRequest(`/api/v1/admin/members?${params}`);
}

// GET /api/v1/admin/members/{userId}: the account, every membership (newest first) and the profile.
export function fetchMember(userId) {
    return authRequest(`/api/v1/admin/members/${encodeURIComponent(userId)}`);
}

// POST /api/v1/admin/members/{userId}/membership/approve. Only works for a student waiting for verification
// (a 409 otherwise). Returns the membership, now ACTIVE for 12 months.
export function approveStudent(userId) {
    return authRequest(`/api/v1/admin/members/${encodeURIComponent(userId)}/membership/approve`, {
        method: "POST",
    });
}

// POST /api/v1/admin/members/{userId}/membership/mark-paid. Only for an Ambassador or Ambassador Plus waiting
// for payment (a 409 otherwise). Returns the membership, now ACTIVE and paid for 12 months.
export function markDuesPaid(userId) {
    return authRequest(`/api/v1/admin/members/${encodeURIComponent(userId)}/membership/mark-paid`, {
        method: "POST",
    });
}

// POST /api/v1/admin/members/{userId}/membership/mark-unpaid. Undoes a payment marked by mistake:
// the membership goes back to waiting for payment and its dates are cleared.
export function markDuesUnpaid(userId) {
    return authRequest(`/api/v1/admin/members/${encodeURIComponent(userId)}/membership/mark-unpaid`, {
        method: "POST",
    });
}
