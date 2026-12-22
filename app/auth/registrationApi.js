import { authRequest } from "./session";

// The signed in member's own place at an event: /api/v1/events/{eventId}/registration. All three return
// { registered, registeredAt, canRegister, reason, message, opensAt, placesLeft }. When the member cannot register,
// reason is the API's name for why (see RegistrationPanel) and message says it in words.
const path = (eventId) => `/api/v1/events/${encodeURIComponent(eventId)}/registration`;

export const fetchRegistration = (eventId) => authRequest(path(eventId));

// A 403 (the membership) or 409 (the event) when the member may not register; the error message says why.
export const registerForEvent = (eventId) => authRequest(path(eventId), { method: "PUT" });

// A 409 once the event has started.
export const cancelRegistration = (eventId) => authRequest(path(eventId), { method: "DELETE" });
