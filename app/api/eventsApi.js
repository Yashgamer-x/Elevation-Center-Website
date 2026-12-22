import { request } from "./request";

// The events as everyone sees them. No sign-in needed. An event has: id, title, format, description, host, location,
// startsAt, capacity, plusRegistrationOpensAt (null without early registration), registrationOpensAt, cancelled,
// full (every place is taken).

// GET /api/v1/events: the events that have not started yet, soonest first, cancelled ones included.
// Returns { events, page, size, totalEvents, totalPages }.
export function fetchUpcomingEvents(page, size) {
    return request(`/api/v1/events?page=${page}&size=${size}`);
}

// GET /api/v1/events/{eventId}: any event, also a cancelled or past one. A 404 when there is none.
export function fetchPublicEvent(eventId) {
    return request(`/api/v1/events/${encodeURIComponent(eventId)}`);
}
