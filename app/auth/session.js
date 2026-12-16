import * as authApi from "../api/authApi";
import { ApiError, request } from "../api/request";
import {
    clearTokens,
    getTokens,
    isTokenExpired,
    readTokenClaims,
    saveTokens,
} from "./tokenStorage";

export async function signIn(email, password) {
    const tokens = await authApi.login(email.trim(), password);
    saveTokens(tokens);
}

export async function signUp({ firstName, lastName, email, password }) {
    await authApi.register({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        password,
    });

    // Registering does not return tokens, so sign in right away.
    try {
        await signIn(email, password);
    } catch (error) {
        throw new ApiError(
            "Your account was created, but we could not sign you in. Please use the Sign in tab.",
            error.status
        );
    }
}

// The signed in user's own information: GET /api/v1/users/me.
// Returns { id, firstName, lastName, email, enabled, accountNonLocked, roles, createdAt, updatedAt }.
export function fetchCurrentUser() {
    return authRequest("/api/v1/users/me");
}

// Permanently deletes the signed in user's account: DELETE /api/v1/users/me.
// The password confirms it. A wrong password is a 403, so it never looks like a lost session.
export async function deleteAccount(password) {
    await authRequest("/api/v1/users/me", { method: "DELETE", body: { password } });
    // The server already deleted the user and their refresh tokens, so only this browser is left to clear.
    clearTokens();
}

// Changes the signed in user's password: PUT /api/v1/users/me/password.
// The server revokes every old refresh token (signing out other devices) and returns a new access and
// refresh token, which replace the stored ones so this browser stays signed in.
// A wrong current password is a 403, so it never looks like a lost session.
export async function changePassword(currentPassword, newPassword) {
    const tokens = await authRequest("/api/v1/users/me/password", {
        method: "PUT",
        body: { currentPassword, newPassword },
    });
    saveTokens({ ...getTokens(), ...tokens });
}

// Sets a new password with the token from the reset email. A link that no longer works is a 400.
// The server ends every session of the account, so one left in this browser is forgotten too.
export async function resetPassword(token, newPassword) {
    await authApi.resetPassword(token, newPassword);
    clearTokens();
}

// When the current access token was issued and when it runs out, read from the token.
export function getSessionTimes() {
    const accessToken = getTokens()?.accessToken;
    const claims = accessToken ? readTokenClaims(accessToken) : null;

    return {
        signedInAt: claims?.iat ? new Date(claims.iat * 1000) : null,
        expiresAt: claims?.exp ? new Date(claims.exp * 1000) : null,
    };
}

// Whether the access token belongs to an admin. Only for choosing what to load; the server checks the role itself.
export function isAdminSession() {
    const accessToken = getTokens()?.accessToken;
    return Boolean(accessToken && readTokenClaims(accessToken)?.roles?.includes("ROLE_ADMIN"));
}

export async function signOut() {
    try {
        await authRequest("/api/v1/auth/logout", { method: "POST" });
    } catch {
        // Even if the server call fails, this browser still forgets the user.
    }
    clearTokens();
}

// --- Refresh token -------------------------------------------------------

let refreshing = null; // shared so two requests never refresh at the same time

// Trades the refresh token for new tokens. Returns the new access token.
export function refreshSession() {
    if (!refreshing) {
        refreshing = refresh().finally(() => {
            refreshing = null;
        });
    }
    return refreshing;
}

async function refresh() {
    const current = getTokens();
    if (!current?.refreshToken) throw new ApiError("Please sign in again.", 401);

    try {
        const tokens = await authApi.refreshToken(current.refreshToken);
        saveTokens({ ...current, ...tokens });
        return tokens.accessToken;
    } catch (error) {
        // The server said no (expired, locked, disabled), so sign in again.
        // A network error keeps the tokens so the user can try again later.
        if (error.status >= 400 && error.status < 500) clearTokens();
        throw error;
    }
}

// Returns an access token that is still valid, refreshing it first if needed.
async function getValidAccessToken() {
    const tokens = getTokens();
    if (!tokens?.accessToken) throw new ApiError("Please sign in.", 401);

    if (isTokenExpired(tokens.accessToken)) return refreshSession();
    return tokens.accessToken;
}

// Whether this browser holds a session, without asking the server. Only for choosing what to show.
export function hasSession() {
    return Boolean(getTokens()?.refreshToken);
}

// Throws unless the user is signed in. Used to protect pages.
export async function ensureSignedIn() {
    await getValidAccessToken();
}

// --- Calls that need a signed in user -------------------------------------

function authHeader(accessToken) {
    const tokenType = getTokens()?.tokenType || "Bearer";
    return `${tokenType} ${accessToken}`;
}

// Use this instead of request() for any endpoint that needs the access token.
// If the server rejects the token (401), it refreshes once and tries again.
export async function authRequest(path, options = {}) {
    const accessToken = await getValidAccessToken();

    try {
        return await request(path, { ...options, authorization: authHeader(accessToken) });
    } catch (error) {
        if (error.status !== 401) throw error;

        const newAccessToken = await refreshSession();
        return request(path, { ...options, authorization: authHeader(newAccessToken) });
    }
}
