import { render } from "@testing-library/react";
import { createRoutesStub, useLocation } from "react-router";
import { vi } from "vitest";
import { saveTokens } from "../app/auth/tokenStorage";
import Contacts from "../app/routes/admin/contacts";
import Event from "../app/routes/admin/event";
import Events from "../app/routes/admin/events";
import Member from "../app/routes/admin/member";
import Members from "../app/routes/admin/members";
import Registrations from "../app/routes/admin/registrations";
import NewEvent from "../app/routes/admin/new-event";
import Accessibility from "../app/routes/accessibility";
import Ambassadors from "../app/routes/ambassadors";
import PublicEvent from "../app/routes/event";
import PublicEvents from "../app/routes/events";
import Dashboard from "../app/routes/dashboard";
import Home from "../app/routes/index";
import ResetPassword from "../app/routes/reset-password";
import Settings from "../app/routes/settings";
import Toolkit from "../app/routes/toolkit";
import VerifyAccount from "../app/routes/verify-account";

const encode = (value) => btoa(JSON.stringify(value));

// An unsigned JWT. The website only reads the claims; the API is what checks signatures.
export function makeToken({ roles = ["ROLE_USER"], expiresIn = 3600, id = "token" } = {}) {
    const now = Math.floor(Date.now() / 1000);
    return `${encode({ alg: "none" })}.${encode({ sub: "jane@school.edu", roles, iat: now, exp: now + expiresIn, id })}.x`;
}

export function storeSession(options) {
    const tokens = { accessToken: makeToken(options), refreshToken: "refresh-1", tokenType: "Bearer" };
    saveTokens(tokens);
    return tokens;
}

export const member = {
    id: 1, firstName: "Jane", lastName: "Doe", email: "jane@school.edu", enabled: true, accountNonLocked: true,
    emailVerified: true, roles: ["ROLE_USER"], createdAt: "2026-12-01T12:00:00Z", updatedAt: "2026-12-01T12:00:00Z",
};
export const admin = { ...member, firstName: "Ada", roles: ["ROLE_ADMIN", "ROLE_USER"] };

export const membership = (changes) => ({
    id: 7, tier: "AMBASSADOR", status: "PENDING_PAYMENT", startedAt: null, expiresAt: null, paidAt: null,
    createdAt: "2026-12-01T12:00:00Z", updatedAt: "2026-12-01T12:00:00Z", ...changes,
});
export const profile = (changes) => ({
    id: 9, memberType: "EDUCATOR", organization: "Acme", contactConsent: true, listingConsent: false,
    listingDetailsConsent: false, options: ["NETWORKING"], createdAt: "2026-12-01T12:00:00Z", updatedAt: "2026-12-01T12:00:00Z", ...changes,
});

// This browser, a phone, and one the API does not know.
export const devices = [
    { id: 14, name: "Chrome on Windows", signedInAt: "2026-12-20T14:00:00Z", lastUsedAt: "2026-12-20T15:00:00Z", current: true },
    { id: 12, name: "Safari on iPhone", signedInAt: "2026-12-18T14:00:00Z", lastUsedAt: "2026-12-19T15:00:00Z", current: false },
    { id: 11, name: null, signedInAt: "2026-12-16T14:00:00Z", lastUsedAt: "2026-12-17T15:00:00Z", current: false },
];

// Answers fetch from a table such as { "GET /users/me": member }. A value is a body (200), a [status, body] pair,
// "offline", or a function of the call that returns one of these. A call that is not in the table gets a 404.
// Returns the list of calls made, as { key, body, authorization }.
export function fakeApi(routes) {
    const calls = [];
    vi.stubGlobal("fetch", async (url, { method, headers, body }) => {
        const { pathname, search } = new URL(url);
        const call = {
            key: `${method} ${pathname.replace("/api/v1", "")}`,
            search,
            body: body && JSON.parse(body),
            authorization: headers.Authorization,
        };
        calls.push(call);

        let answer = routes[call.key] ?? [404, { message: "Not found" }];
        if (typeof answer === "function") answer = answer(call);
        if (answer === "offline") throw new TypeError("Failed to fetch");
        const [status, data] = Array.isArray(answer) ? answer : [200, answer];
        return new Response(status === 204 ? null : JSON.stringify(data), { status });
    });
    return calls;
}

export const keys = (calls) => calls.map((call) => call.key);

function Address() {
    const { pathname, hash } = useLocation();
    return <output data-testid="address">{pathname + hash}</output>;
}

const page = (path, Page) => ({ path, Component: () => <><Page/><Address/></> });

// Renders the real pages starting at path.
export function renderSite(path) {
    const Site = createRoutesStub([
        page("/", Home),
        page("/accessibility", Accessibility),
        page("/ambassadors", Ambassadors),
        page("/events", PublicEvents),
        page("/events/:eventId", PublicEvent),
        page("/reset-password", ResetPassword),
        page("/verify-account", VerifyAccount),
        page("/dashboard", Dashboard),
        page("/settings", Settings),
        page("/toolkit", Toolkit),
        page("/admin/members", Members),
        page("/admin/members/:userId", Member),
        page("/admin/contacts", Contacts),
        page("/admin/events", Events),
        page("/admin/events/new", NewEvent),
        page("/admin/events/:eventId", Event),
        page("/admin/events/:eventId/registrations", Registrations),
    ]);
    return render(<Site initialEntries={[path]}/>);
}
