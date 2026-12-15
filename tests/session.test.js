import { describe, expect, it } from "vitest";
import {
    authRequest, changePassword, deleteAccount, ensureSignedIn, fetchCurrentUser, hasSession, isAdminSession, signIn, signOut, signUp,
} from "../app/auth/session";
import { getTokens } from "../app/auth/tokenStorage";
import { fetchMembership } from "../app/auth/memberData";
import { fakeApi, keys, makeToken, member, storeSession } from "./helpers";

const TOKENS = { accessToken: makeToken(), refreshToken: "refresh-9", tokenType: "Bearer" };

describe("signing in and up", () => {
    it("saves the tokens and trims the email, but never the password", async () => {
        const calls = fakeApi({ "POST /auth/login": TOKENS });
        await signIn(" jane@school.edu ", " pass ");
        expect(calls[0].body).toEqual({ email: "jane@school.edu", password: " pass " });
        expect(getTokens()).toEqual(TOKENS);
        expect(hasSession()).toBe(true);
    });

    it("saves nothing when the password is wrong", async () => {
        fakeApi({ "POST /auth/login": [401, { message: "Invalid email or password" }] });
        await expect(signIn("a@b.co", "x")).rejects.toMatchObject({ status: 401, message: "Invalid email or password" });
        expect(hasSession()).toBe(false);
    });

    it("says the account exists when only the sign in after registering fails", async () => {
        fakeApi({ "POST /auth/register": [201, {}], "POST /auth/login": "offline" });
        await expect(signUp({ firstName: "Jane", lastName: "Doe", email: "a@b.co", password: "x" }))
            .rejects.toThrow(/account was created/);
    });
});

describe("refreshing the session", () => {
    it("refreshes an expired access token before the call", async () => {
        storeSession({ expiresIn: -5 });
        const calls = fakeApi({ "POST /auth/refresh-token": TOKENS, "GET /users/me": member });
        await fetchCurrentUser();
        expect(keys(calls)).toEqual(["POST /auth/refresh-token", "GET /users/me"]);
        expect(calls[1].authorization).toBe(`Bearer ${TOKENS.accessToken}`);
        expect(getTokens()).toEqual(TOKENS);
    });

    it("refreshes once and repeats the call after a 401", async () => {
        const old = storeSession({ id: "old" });
        const calls = fakeApi({
            "POST /auth/refresh-token": { ...TOKENS, accessToken: makeToken({ id: "new" }) },
            "GET /users/me": ({ authorization }) => (authorization.endsWith(old.accessToken) ? [401, {}] : member),
        });
        expect(await fetchCurrentUser()).toEqual(member);
        expect(keys(calls)).toEqual(["GET /users/me", "POST /auth/refresh-token", "GET /users/me"]);
    });

    it("shares one refresh between calls made at the same time", async () => {
        storeSession({ expiresIn: -5 });
        const calls = fakeApi({ "POST /auth/refresh-token": TOKENS, "GET /users/me": member });
        await Promise.all([fetchCurrentUser(), fetchCurrentUser(), fetchCurrentUser()]);
        expect(keys(calls).filter((key) => key === "POST /auth/refresh-token")).toHaveLength(1);
    });

    it("forgets the session when the server refuses the refresh token", async () => {
        storeSession({ expiresIn: -5 });
        fakeApi({ "POST /auth/refresh-token": [401, { message: "Expired" }] });
        await expect(ensureSignedIn()).rejects.toMatchObject({ status: 401 });
        expect(hasSession()).toBe(false);
    });

    it.each([["the server is unreachable", "offline"], ["the server has a problem", [500, {}]]])(
        "keeps the session when %s", async (_, answer) => {
            storeSession({ expiresIn: -5 });
            fakeApi({ "POST /auth/refresh-token": answer });
            await expect(ensureSignedIn()).rejects.toThrow();
            expect(hasSession()).toBe(true);
        });

    it("asks to sign in when there is no session", async () => {
        const calls = fakeApi({});
        await expect(ensureSignedIn()).rejects.toMatchObject({ status: 401 });
        expect(calls).toEqual([]);
    });
});

describe("account actions", () => {
    it("signs out of this browser even when the server cannot be reached", async () => {
        storeSession();
        fakeApi({ "POST /auth/logout": "offline" });
        await signOut();
        expect(getTokens()).toBeNull();
    });

    it("keeps the new tokens after a password change", async () => {
        storeSession();
        fakeApi({ "PUT /users/me/password": { accessToken: TOKENS.accessToken, refreshToken: "refresh-9" } });
        await changePassword("old", "new");
        expect(getTokens()).toEqual(TOKENS);
    });

    it("clears the session only when the account was really deleted", async () => {
        storeSession();
        fakeApi({ "DELETE /users/me": [403, { message: "Incorrect password" }] });
        await expect(deleteAccount("wrong")).rejects.toMatchObject({ status: 403 });
        expect(hasSession()).toBe(true);

        fakeApi({ "DELETE /users/me": [204] });
        await deleteAccount("right");
        expect(hasSession()).toBe(false);
    });

    it("reads the admin role from the access token", () => {
        expect(isAdminSession()).toBe(false);
        storeSession();
        expect(isAdminSession()).toBe(false);
        storeSession({ roles: ["ROLE_ADMIN", "ROLE_USER"] });
        expect(isAdminSession()).toBe(true);
    });
});

describe("API errors", () => {
    it.each([
        ["every validation message", [422, { message: "Validation failed", validationErrors: { a: "A is bad.", b: "B is bad." } }], "A is bad. B is bad."],
        ["the server's message", [409, { message: "Email already exists" }], "Email already exists"],
        ["a general message when there is none", [500, null], "Something went wrong. Please try again."],
        ["that the server is unreachable", "offline", "Cannot reach the server. Please try again."],
    ])("shows %s", async (_, answer, message) => {
        storeSession();
        fakeApi({ "GET /x": answer });
        await expect(authRequest("/api/v1/x")).rejects.toThrow(message);
    });

    it("treats only a 404 as no membership yet", async () => {
        storeSession();
        fakeApi({ "GET /users/me/membership": [404, {}] });
        expect(await fetchMembership()).toBeNull();
        fakeApi({ "GET /users/me/membership": [500, {}] });
        await expect(fetchMembership()).rejects.toMatchObject({ status: 500 });
    });
});
