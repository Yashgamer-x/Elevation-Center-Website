import { describe, expect, it } from "vitest";
import { saveProfile, startMembership, updatePreferences } from "../app/auth/memberData";
import { MEMBER_TYPES, MENTEE_OPTIONS, MENTOR_OPTIONS, TIERS } from "../app/data/joinOptions";
import { isAwaitingApproval, isAwaitingPayment, isPaidAmbassador, memberTypeLabel, optionLabels, tierLabel } from "../app/utils/memberDisplay";
import { toolkitAccess } from "../app/utils/toolkitAccess";
import { admin, fakeApi, member, membership, storeSession } from "./helpers";

// Names the API accepts (MembershipTier, MemberType and MemberOption in the ElevationCenter project).
const API_TIERS = ["STUDENT", "AMBASSADOR", "AMBASSADOR_PLUS"];
const API_TYPES = ["MANUFACTURING_EMPLOYEE", "EDUCATOR", "STUDENT", "RETIREE", "SERVICE_PROVIDER", "OTHER"];
const API_OPTIONS = ["MENTOR_STUDENTS", "SPEAK_AT_SCHOOLS_OR_EVENTS", "NETWORKING", "WELCOME_CONVERSATION", "FIND_A_MENTOR", "LEARN_ABOUT_CAREERS"];

const answers = (changes) => ({
    tier: "Ambassador", memberType: "Educator", organization: " Acme ", consent: true, listing: true, options: [], ...changes,
});

describe("what is sent to the API", () => {
    it("every tier, member type and option on the form has an API name, and reads back the same", async () => {
        storeSession();
        const calls = fakeApi({ "POST /users/me/membership": {}, "PUT /users/me/profile": {} });

        for (const { name } of TIERS) await startMembership(name);
        expect(calls.map((call) => call.body.tier)).toEqual(API_TIERS);
        expect(API_TIERS.map(tierLabel)).toEqual(TIERS.map((tier) => tier.name));

        calls.length = 0;
        for (const memberType of MEMBER_TYPES) await saveProfile(answers({ memberType }));
        expect(calls.map((call) => call.body.memberType)).toEqual(API_TYPES);
        expect(API_TYPES.map(memberTypeLabel)).toEqual(MEMBER_TYPES);

        calls.length = 0;
        const options = [...new Set([...MENTOR_OPTIONS, ...MENTEE_OPTIONS])];
        await saveProfile(answers({ options }));
        expect(calls[0].body.options).toEqual(API_OPTIONS);
        expect(optionLabels(API_OPTIONS)).toEqual(options);
    });

    it("saves a student as a student, with the organization trimmed", async () => {
        storeSession();
        const calls = fakeApi({ "PUT /users/me/profile": {} });
        await saveProfile(answers({ tier: "Student", memberType: "", listing: false }));
        expect(calls[0].body).toEqual({
            memberType: "STUDENT", organization: "Acme", contactConsent: true, listingConsent: false, options: [],
        });
    });

    it("leaves the listing out of a preferences change when it is not given", async () => {
        storeSession();
        const calls = fakeApi({ "PATCH /users/me/profile": {} });
        await updatePreferences({ options: ["Mentor students"] });
        await updatePreferences({ options: [], listingConsent: false });
        expect(calls.map((call) => call.body)).toEqual([
            { options: ["MENTOR_STUDENTS"] }, { options: [], listingConsent: false },
        ]);
    });
});

describe("toolkitAccess", () => {
    const FUTURE = "2999-01-01T00:00:00Z";
    const PAST = "2020-01-01T00:00:00Z";

    it.each([
        ["no membership", null, false, /Start your membership/],
        ["a waiting student", membership({ tier: "STUDENT", status: "PENDING_VERIFICATION" }), false, /approves/],
        ["unpaid dues", membership(), false, /dues/],
        ["an active membership", membership({ status: "ACTIVE", expiresAt: FUTURE }), true, /^$/],
        ["an active membership past its renewal date", membership({ status: "ACTIVE", expiresAt: PAST }), false, /lapsed/],
        ["a lapsed membership", membership({ status: "LAPSED", expiresAt: PAST }), false, /lapsed/],
    ])("%s", (_, current, allowed, reason) => {
        const access = toolkitAccess(member, current);
        expect(access.allowed).toBe(allowed);
        expect(access.reason).toMatch(reason);
    });

    it("admins need no membership", () => {
        expect(toolkitAccess(admin, null)).toMatchObject({ allowed: true, asAdmin: true });
    });
});

it("offers an admin only the action that fits the membership", () => {
    const actions = (current) => [isAwaitingApproval(current), isAwaitingPayment(current), isPaidAmbassador(current)];
    expect(actions(null)).toEqual([false, false, false]);
    expect(actions(membership({ tier: "STUDENT", status: "PENDING_VERIFICATION" }))).toEqual([true, false, false]);
    expect(actions(membership())).toEqual([false, true, false]);
    expect(actions(membership({ status: "ACTIVE", paidAt: "2026-12-01T12:00:00Z" }))).toEqual([false, false, true]);
    expect(actions(membership({ tier: "STUDENT", status: "ACTIVE" }))).toEqual([false, false, false]);
});
