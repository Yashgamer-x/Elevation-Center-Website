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
