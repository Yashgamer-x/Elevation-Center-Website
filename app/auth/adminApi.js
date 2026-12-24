import { authRequest } from "./session";

// Admin-only calls (/api/v1/admin/**). A signed-in member who is not an admin gets a 403.

// GET /api/v1/admin/members. Every filter is optional; the server keeps size between 1 and 100.
// Returns { members, page, size, totalMembers, totalPages }.
export function listMembers({ status, tier, memberType, option, permission, search, page = 0, size = 20 } = {}) {
    const params = new URLSearchParams();
    if (status) params.set("status", status);
    if (tier) params.set("tier", tier);
    if (memberType) params.set("memberType", memberType);
    if (option) params.set("option", option);
    if (permission) params.set("permission", permission);
    if (search?.trim()) params.set("search", search.trim());
    params.set("page", String(page));
    params.set("size", String(size));

    return authRequest(`/api/v1/admin/members?${params}`);
}

// GET /api/v1/admin/contacts: the members who agreed to be contacted. Every filter is optional. contacted is NEVER,
// NOT_IN_30_DAYS or NOT_IN_90_DAYS. sort is NAME, NEWEST, OCCUPATION, ORGANIZATION, LONGEST_AGO or RECENTLY_CONTACTED.
// Returns { contacts, page, size, totalContacts, totalPages }.
export function listContacts({ page = 0, size = 20, ...filters } = {}) {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    params.set("page", String(page));
    params.set("size", String(size));

    return authRequest(`/api/v1/admin/contacts?${params}`);
}

// GET /api/v1/admin/contacts/emails: takes the same filters, and returns { emails } for everyone who matches, not one page.
export function listContactEmails(filters = {}) {
    const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
    return authRequest(`/api/v1/admin/contacts/emails?${params}`);
}

// /api/v1/admin/contacts/{userId}/records: every time the team contacted this member, latest first.
// Returns [{ id, contactedOn, method, note, recordedBy, createdAt }]. contactedOn is a day, such as "2026-12-23".
export function listContactRecords(userId) {
    return authRequest(`/api/v1/admin/contacts/${encodeURIComponent(userId)}/records`);
}

// Takes { contactedOn, method, note }. It only writes the contact down. A 409 when they have not agreed to be contacted.
export function recordContact(userId, record) {
    return authRequest(`/api/v1/admin/contacts/${encodeURIComponent(userId)}/records`, { method: "POST", body: record });
}

export function deleteContactRecord(userId, recordId) {
    return authRequest(
        `/api/v1/admin/contacts/${encodeURIComponent(userId)}/records/${encodeURIComponent(recordId)}`, { method: "DELETE" });
}

// GET /api/v1/admin/members/{userId}: the account, every membership (newest first), the profile, and
// events, latest first: [{ eventId, title, startsAt, cancelled, registeredAt, attendedAt }].
export function fetchMember(userId) {
    return authRequest(`/api/v1/admin/members/${encodeURIComponent(userId)}`);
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

// GET /api/v1/admin/events: every event, latest start date first. Each has registered, the number of members registered.
// Returns { events, page, size, totalEvents, totalPages }.
export function listEvents({ page = 0, size = 20 } = {}) {
    return authRequest(`/api/v1/admin/events?${new URLSearchParams({ page, size })}`);
}

// POST /api/v1/admin/events. Takes what toEventRequest (utils/eventForm.js) returns, and returns the saved event.
export function createEvent(event) {
    return authRequest("/api/v1/admin/events", { method: "POST", body: event });
}

// GET /api/v1/admin/events/{eventId}
export function fetchEvent(eventId) {
    return authRequest(`/api/v1/admin/events/${encodeURIComponent(eventId)}`);
}

// PUT /api/v1/admin/events/{eventId}. Replaces every detail and returns the event. A 409 when it is cancelled or has
// started.
export function updateEvent(eventId, event) {
    return authRequest(`/api/v1/admin/events/${encodeURIComponent(eventId)}`, { method: "PUT", body: event });
}

// POST /api/v1/admin/events/{eventId}/cancel. Cannot be undone. A 409 as above.
export function cancelEvent(eventId) {
    return authRequest(`/api/v1/admin/events/${encodeURIComponent(eventId)}/cancel`, { method: "POST" });
}

// DELETE /api/v1/admin/events/{eventId}. Removes it for good. A 409 when members have registered for it.
export function deleteEvent(eventId) {
    return authRequest(`/api/v1/admin/events/${encodeURIComponent(eventId)}`, { method: "DELETE" });
}

// GET /api/v1/admin/events/{eventId}/registrations: who has a place, by last name. search is part of a name or email.
// Returns { members: [{ userId, firstName, lastName, email, tier, registeredAt, attendedAt }], attended, checkInOpen,
// page, size, totalMembers, totalPages }. attended counts everyone who is checked in, whatever the search is.
export function listRegistrations(eventId, { search, page = 0, size = 50 } = {}) {
    const params = new URLSearchParams({ page, size });
    if (search?.trim()) params.set("search", search.trim());
    return authRequest(`/api/v1/admin/events/${encodeURIComponent(eventId)}/registrations?${params}`);
}

// PUT (check in) or DELETE (undo) /api/v1/admin/events/{eventId}/registrations/{userId}/attendance. A 409 before the day
// of the event or when it is cancelled, and a 404 when the member is no longer registered.
export function setAttendance(eventId, userId, attended) {
    return authRequest(
        `/api/v1/admin/events/${encodeURIComponent(eventId)}/registrations/${encodeURIComponent(userId)}/attendance`,
        { method: attended ? "PUT" : "DELETE" },
    );
}
