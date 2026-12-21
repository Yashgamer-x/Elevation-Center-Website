import { request } from "./request";

// One function per auth endpoint. They only talk to the server;
// saving tokens is done in auth/session.js.

// Creates a disabled account and emails a link to confirm it. The profile is saved with it.
export function register({ firstName, lastName, email, password, profile }) {
    return request("/api/v1/auth/register", {
        method: "POST",
        body: { firstName, lastName, email, password, profile },
    });
}

// Emails a new link if an account with this address is waiting. The answer is the same either way.
export function resendVerification(email) {
    return request("/api/v1/auth/resend-verification", {
        method: "POST",
        body: { email },
    });
}

// "Yes, this was me": enables the account. A link that no longer works is a 400.
export function verifyAccount(token) {
    return request("/api/v1/auth/verify-account", {
        method: "POST",
        body: { token },
    });
}

// "This was not me": deletes the account, which was never enabled.
export function rejectAccount(token) {
    return request("/api/v1/auth/reject-account", {
        method: "POST",
        body: { token },
    });
}

export function login(email, password) {
    return request("/api/v1/auth/login", {
        method: "POST",
        body: { email, password },
    });
}

export function refreshToken(refreshToken) {
    return request("/api/v1/auth/refresh-token", {
        method: "POST",
        body: { refreshToken },
    });
}

// Emails a reset link if the address has an account. The answer is the same either way.
export function forgotPassword(email) {
    return request("/api/v1/auth/forgot-password", {
        method: "POST",
        body: { email },
    });
}

export function resetPassword(token, newPassword) {
    return request("/api/v1/auth/reset-password", {
        method: "POST",
        body: { token, newPassword },
    });
}
