import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { hasSession } from "../app/auth/session";
import { admin, fakeApi, keys, member, membership, profile, renderSite, storeSession } from "./helpers";

const MEMBER_API = { "GET /users/me": member, "GET /users/me/membership": membership(), "GET /users/me/profile": profile() };
const ADMIN = { roles: ["ROLE_ADMIN", "ROLE_USER"] };

const click = (name) => userEvent.click(screen.getByRole("button", { name }));
const address = () => screen.getByTestId("address").textContent;

describe("signed-in pages", () => {
    it.each(["/dashboard", "/settings", "/toolkit", "/admin/members", "/admin/members/1"])(
        "%s sends a visitor to the sign-in form", async (path) => {
            const calls = fakeApi({});
            renderSite(path);
            await waitFor(() => expect(address()).toBe("/#signin"));
            expect(await screen.findByText("Welcome back")).toBeInTheDocument();
            expect(calls).toEqual([]);
        });

    it("an ended session goes to the sign-in form, not the signed-in panel", async () => {
        storeSession({ expiresIn: -5 });
        fakeApi({ "POST /auth/refresh-token": [401, {}] });
        renderSite("/dashboard");
        expect(await screen.findByText("Welcome back")).toBeInTheDocument();
        expect(hasSession()).toBe(false);
    });

    it("offers a retry when the server is unreachable", async () => {
        storeSession();
        fakeApi({ "GET /users/me": "offline" });
        renderSite("/dashboard");
        expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
        fakeApi(MEMBER_API);
        await click("Try again");
        expect(await screen.findByText("Welcome, Jane")).toBeInTheDocument();
    });
});

describe("dashboard", () => {
    it("shows a member their membership and nothing left to finish", async () => {
        storeSession();
        fakeApi(MEMBER_API);
        renderSite("/dashboard");
        expect(await screen.findByText("Waiting for payment")).toBeInTheDocument();
        expect(screen.queryByText(/^(Finish|Choose) your/)).not.toBeInTheDocument();
    });

    it("does not ask for an admin's membership or profile", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({ "GET /users/me": admin });
        renderSite("/dashboard");
        expect(await screen.findByText("Admin account")).toBeInTheDocument();
        expect(new Set(keys(calls))).toEqual(new Set(["GET /users/me"]));
        expect(screen.queryByText(/^(Finish|Choose) your/)).not.toBeInTheDocument();
    });

    it("asks only for the member details when just those are missing", async () => {
        storeSession();
        let saved = null;
        const calls = fakeApi({
            ...MEMBER_API,
            "GET /users/me/profile": () => saved ?? [404, {}],
            "PUT /users/me/profile": () => (saved = profile()),
        });
        renderSite("/dashboard");
        await screen.findByText("Finish your profile");
        await userEvent.selectOptions(screen.getByLabelText("I am a"), "Educator");
        await userEvent.type(screen.getByLabelText("Employer, school or organization"), "Acme");
        await click("Save my details");
        expect(screen.getByRole("alert")).toHaveTextContent("agree to be contacted");

        await userEvent.click(screen.getByLabelText(/agree to be contacted/));
        await click("Save my details");
        await waitFor(() => expect(screen.queryByText("Finish your profile")).not.toBeInTheDocument());
        expect(keys(calls)).not.toContain("POST /users/me/membership");
    });
});

describe("choosing a membership", () => {
    const NEW_API = { ...MEMBER_API, "GET /users/me/membership": [404, {}] };

    it("is the first thing a new member does, and says what happens with the dues", async () => {
        storeSession();
        let current = [404, {}];
        const calls = fakeApi({
            ...NEW_API, "GET /users/me/membership": () => current,
            "POST /users/me/membership": () => (current = membership({ tier: "AMBASSADOR_PLUS" })),
        });
        renderSite("/dashboard");
        expect(await screen.findByText("Choose your membership")).toBeInTheDocument();
        await click("Start my membership");
        expect(screen.getByRole("alert")).toHaveTextContent("Choose a membership to continue.");
        expect(keys(calls)).not.toContain("POST /users/me/membership");

        await userEvent.click(screen.getByRole("radio", { name: /^Ambassador Plus\s*\$75/ }));
        await click("Start my membership");
        expect(await screen.findByText(/We will email you instructions to pay your dues/)).toBeInTheDocument();
        expect(screen.queryByText("Choose your membership")).not.toBeInTheDocument();
        expect(calls.find((call) => call.key === "POST /users/me/membership").body).toEqual({ tier: "AMBASSADOR_PLUS" });
    });

    it.each([
        ["jane@unh.newhaven.edu", true, "Free"], ["jane@newhaven.edu", false, "\\$50"], ["jane@yale.edu", true, "\\$50"],
    ])("shows %s (confirmed: %s) the price of Ambassador: %s", async (email, emailVerified, price) => {
        storeSession();
        fakeApi({ ...NEW_API, "GET /users/me": { ...member, email, emailVerified } });
        renderSite("/dashboard");
        expect(await screen.findByRole("radio", { name: new RegExp(`^Ambassador\\s*${price}`) })).toBeInTheDocument();
    });
});

describe("the Free tier", () => {
    const FREE_API = { ...MEMBER_API, "GET /users/me/membership": membership({ tier: "FREE", status: "ACTIVE", startedAt: "2026-12-01T12:00:00Z" }) };

    it("shows no dues and no end date, and upgrades from the dashboard", async () => {
        storeSession();
        let current = FREE_API["GET /users/me/membership"];
        const calls = fakeApi({
            ...FREE_API, "GET /users/me/membership": () => current,
            "POST /users/me/membership": () => (current = membership()),
        });
        renderSite("/dashboard");
        expect(await screen.findByText("Never runs out")).toBeInTheDocument();
        expect(screen.getByText(/Upgrade on your dashboard/)).toBeInTheDocument();
        expect(screen.queryByRole("radio", { name: /^Free/ })).not.toBeInTheDocument();
        await userEvent.click(screen.getByRole("radio", { name: /^Ambassador\s*\$50/ }));
        await click("Upgrade");
        expect(await screen.findByText("Waiting for payment")).toBeInTheDocument();
        expect(screen.queryByText("Upgrade your membership")).not.toBeInTheDocument();
        expect(calls.find((call) => call.key === "POST /users/me/membership").body).toEqual({ tier: "AMBASSADOR" });
    });

    it("shows why an upgrade was refused", async () => {
        storeSession();
        fakeApi({ ...FREE_API, "POST /users/me/membership": [409, { message: "You already have a membership" }] });
        renderSite("/dashboard");
        await userEvent.click(await screen.findByRole("radio", { name: /^Ambassador Plus/ }));
        await click("Upgrade");
        expect(await screen.findByText("You already have a membership")).toBeInTheDocument();
    });

    it("can change preferences, which say that they come with Ambassador", async () => {
        storeSession();
        fakeApi(FREE_API);
        renderSite("/settings");
        expect(await screen.findByText(/come with an Ambassador membership/)).toBeInTheDocument();
        expect(screen.getByLabelText("Mentor students")).toBeEnabled();
    });
});

it("can visit the main website and come back without signing out", async () => {
    storeSession();
    fakeApi(MEMBER_API);
    renderSite("/dashboard");
    await userEvent.click(await screen.findByRole("link", { name: "Main website" }));
    await waitFor(() => expect(address()).toBe("/"));
    expect(hasSession()).toBe(true);
    await userEvent.click(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Dashboard" }));
    await waitFor(() => expect(address()).toBe("/dashboard"));
});

describe("settings", () => {
    it("saves changed preferences", async () => {
        storeSession();
        const calls = fakeApi({ ...MEMBER_API, "PATCH /users/me/profile": {} });
        renderSite("/settings");
        await userEvent.click(await screen.findByLabelText("Mentor students"));
        await click("Save preferences");
        expect(await screen.findByText("Your preferences were saved.")).toBeInTheDocument();
        expect(calls.find((call) => call.key === "PATCH /users/me/profile").body)
            .toEqual({
                options: ["NETWORKING", "MENTOR_STUDENTS"], listingConsent: false, listingDetailsConsent: false,
            });
    });

    // Opens Settings with this listing saved, and returns the listing sent by each save.
    async function openListing(saved) {
        storeSession();
        let current = profile(saved);
        const calls = fakeApi({
            ...MEMBER_API,
            "GET /users/me/profile": () => current,
            "PATCH /users/me/profile": ({ body }) => (current = { ...current, ...body }),
        });
        renderSite("/settings");
        await screen.findByLabelText(/^List me/);
        return () => calls.filter((call) => call.key === "PATCH /users/me/profile")
            .map(({ body }) => [body.listingConsent, body.listingDetailsConsent]);
    }
    const alsoShow = () => screen.queryByLabelText(/^Also show my occupation/);

    it("agrees to every detail with the one box, which names them all", async () => {
        const saves = await openListing({ listingConsent: false });
        expect(alsoShow()).not.toBeInTheDocument();
        await userEvent.click(screen.getByLabelText(/^List me.*name, occupation .* and employer, school or organization/));
        await click("Save preferences");
        expect(await screen.findByText("Your preferences were saved.")).toBeInTheDocument();
        expect(saves()).toEqual([[true, true]]);
        expect(screen.getByRole("button", { name: "Save preferences" })).toBeDisabled();
    });

    it("keeps showing only the name of someone who agreed to that, until they tick the rest", async () => {
        const saves = await openListing({ listingConsent: true, listingDetailsConsent: false });
        expect(screen.getByText("Right now the page shows only your name.")).toBeInTheDocument();
        expect(alsoShow()).not.toBeChecked();

        // Saving something else does not show more about them.
        await userEvent.click(screen.getByLabelText("Mentor students"));
        await click("Save preferences");
        expect(await screen.findByText("Your preferences were saved.")).toBeInTheDocument();
        expect(saves()).toEqual([[true, false]]);

        await userEvent.click(alsoShow());
        await click("Save preferences");
        await waitFor(() => expect(alsoShow()).not.toBeInTheDocument());
        expect(saves()).toEqual([[true, false], [true, true]]);
        expect(screen.getByRole("button", { name: "Save preferences" })).toBeDisabled();
    });

    it("leaves the Ambassador page completely", async () => {
        const saves = await openListing({ listingConsent: true, listingDetailsConsent: true });
        await userEvent.click(screen.getByLabelText(/^List me/));
        await click("Save preferences");
        expect(await screen.findByText("Your preferences were saved.")).toBeInTheDocument();
        expect(saves()).toEqual([[false, false]]);
    });

    it.each([
        [true, true, "Listed"],
        [true, false, "Listed, name only"],
        [false, false, "Not listed"],
    ])("shows listing %s with details %s as %s on the dashboard", async (listingConsent, listingDetailsConsent, text) => {
        storeSession();
        fakeApi({ ...MEMBER_API, "GET /users/me/profile": profile({ listingConsent, listingDetailsConsent }) });
        renderSite("/dashboard");
        expect(await screen.findByText(text)).toBeInTheDocument();
    });

    it("changes the password, and explains a wrong current one", async () => {
        storeSession();
        let answer = [403, {}];
        fakeApi({ ...MEMBER_API, "PUT /users/me/password": () => answer });
        renderSite("/settings");
        await userEvent.type(await screen.findByLabelText("Current password"), "Example@123");
        await userEvent.type(screen.getByLabelText("New password"), "Changed@123");
        await userEvent.type(screen.getByLabelText("Confirm new password"), "Changed@123");
        await click("Change password");
        expect(await screen.findByText("Your current password is not right.")).toBeInTheDocument();
        answer = { accessToken: "a", refreshToken: "b" };
        await click("Change password");
        expect(await screen.findByText("Your password was changed.")).toBeInTheDocument();
    });

    it("deletes the account and says so on the home page", async () => {
        storeSession();
        let answer = [403, { message: "Incorrect password" }];
        fakeApi({ ...MEMBER_API, "DELETE /users/me": () => answer });
        renderSite("/settings");
        await userEvent.click(await screen.findByRole("button", { name: "Delete my account" }));
        await userEvent.type(screen.getByLabelText("Confirm with your password"), "Example@123");
        await click("Permanently delete account");
        expect(await screen.findByText("Incorrect password")).toBeInTheDocument();
        answer = [204];
        await click("Permanently delete account");
        expect(await screen.findByText(/account has been deleted/)).toBeInTheDocument();
        expect(address()).toBe("/");
        expect(hasSession()).toBe(false);
    });

    it.each([
        ["changing the password", "PUT /users/me/password", async () => {
            await userEvent.type(await screen.findByLabelText("Current password"), "Example@123");
            await userEvent.type(screen.getByLabelText("New password"), "Changed@123");
            await userEvent.type(screen.getByLabelText("Confirm new password"), "Changed@123");
            await click("Change password");
        }],
        ["deleting the account", "DELETE /users/me", async () => {
            await userEvent.click(await screen.findByRole("button", { name: "Delete my account" }));
            await userEvent.type(screen.getByLabelText("Confirm with your password"), "Example@123");
            await click("Permanently delete account");
        }],
    ])("goes to the sign-in form when the session ends while %s", async (_, call, act) => {
        storeSession();
        fakeApi({ ...MEMBER_API, [call]: [401, {}], "POST /auth/refresh-token": [401, {}] });
        renderSite("/settings");
        await act();
        expect(await screen.findByText("Welcome back")).toBeInTheDocument();
        expect(address()).toBe("/#signin");
    });
});

describe("toolkit", () => {
    it("tells a locked member why without asking for the content", async () => {
        storeSession();
        const calls = fakeApi(MEMBER_API);
        renderSite("/toolkit");
        expect(await screen.findByText(/once your membership dues are confirmed/)).toBeInTheDocument();
        expect(keys(calls)).not.toContain("GET /toolkit");
    });

    it("shows the server's reason when the server refuses", async () => {
        storeSession();
        fakeApi({
            ...MEMBER_API,
            "GET /users/me/membership": membership({ status: "ACTIVE", expiresAt: "2999-01-01T00:00:00Z" }),
            "GET /toolkit": [403, { message: "Your membership has lapsed." }],
        });
        renderSite("/toolkit");
        expect(await screen.findByText("Your membership has lapsed.")).toBeInTheDocument();
    });
});

describe("admin", () => {
    const row = (current) => ({
        userId: 5, firstName: "Sam", lastName: "Lee", email: "sam@school.edu", role: "USER", enabled: true,
        accountNonLocked: true, registeredAt: "2026-12-01T12:00:00Z", membership: current, memberType: "STUDENT", organization: "UNH",
    });
    const list = (current) => ({ members: [row(current)], page: 0, size: 20, totalMembers: 1, totalPages: 1 });
    const detail = (current) => ({ ...row(current), id: 5, createdAt: "2026-12-01T12:00:00Z", updatedAt: "2026-12-01T12:00:00Z", memberships: [current], profile: null, events: [] });
    const paid = membership({ status: "ACTIVE", paidAt: "2026-12-02T12:00:00Z", expiresAt: "2027-12-02T12:00:00Z" });

    it("shows a member's events and whether they came", async () => {
        storeSession({ roles: ["ROLE_ADMIN", "ROLE_USER"] });
        const event = (eventId, title, changes) => ({
            eventId, title, startsAt: "2026-03-18T22:00:00Z", cancelled: false, registeredAt: "2026-02-04T14:00:00Z",
            attendedAt: null, ...changes,
        });
        fakeApi({ "GET /users/me": admin, "GET /admin/members/5": { ...detail(paid), events: [
            event(4, "Next tour", { startsAt: "2098-03-18T22:00:00Z" }),
            event(3, "Evening", { attendedAt: "2026-03-18T21:48:00Z" }),
            event(2, "Called off", { cancelled: true }),
            event(1, "Old tour"),
        ] } });
        renderSite("/admin/members/5");
        expect(await screen.findByText("Registered for 4, attended 1.")).toBeInTheDocument();
        for (const [title, label] of [["Next tour", "Registered"], ["Evening", "Attended"],
            ["Called off", "Event cancelled"], ["Old tour", "Not checked in"]]) {
            const row = screen.getByRole("link", { name: title }).closest("tr");
            expect(row.lastChild.textContent).toBe(label);
            expect(row).toHaveTextContent(/Mar 18, 20(26|98), 6:00.PM/);
        }
        expect(screen.getByRole("link", { name: "Evening" })).toHaveAttribute("href", "/admin/events/3");
    });

    it("says so when a member has no events", async () => {
        storeSession({ roles: ["ROLE_ADMIN", "ROLE_USER"] });
        fakeApi({ "GET /users/me": admin, "GET /admin/members/5": detail(paid) });
        renderSite("/admin/members/5");
        expect(await screen.findByText("This member is not registered for any event.")).toBeInTheDocument();
    });

    it.each(["/admin/members", "/admin/members/5"])("%s refuses a member without asking the server", async (path) => {
        storeSession();
        const calls = fakeApi(MEMBER_API);
        renderSite(path);
        expect(await screen.findByText("Admins only")).toBeInTheDocument();
        expect(keys(calls).filter((key) => key.includes("/admin/"))).toEqual([]);
    });

    it("filters the list and marks dues paid from it", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({
            "GET /users/me": admin, "GET /admin/members": list(membership()),
            "POST /admin/members/5/membership/mark-paid": paid,
        });
        renderSite("/admin/members");
        await userEvent.click(await screen.findByRole("button", { name: "Waiting for payment" }));
        await waitFor(() => expect(calls.at(-1).search).toContain("status=PENDING_PAYMENT"));
        await userEvent.click(await screen.findByRole("button", { name: /^Mark paid/ }));
        expect(await screen.findByText(/Marked Sam Lee as paid/)).toBeInTheDocument();
    });

    it("filters by occupation, interest and permission together, and clears them all", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({ "GET /users/me": admin, "GET /admin/members": list(membership()) });
        renderSite("/admin/members?page=2");
        await userEvent.selectOptions(await screen.findByLabelText("Occupation"), "Educator");
        await userEvent.selectOptions(screen.getByLabelText("Interested in"), "Mentor students");
        await userEvent.selectOptions(screen.getByLabelText("Agreed to"), "Contact and introductions");
        await waitFor(() => expect(calls.at(-1).search)
            .toBe("?memberType=EDUCATOR&option=MENTOR_STUDENTS&permission=CONTACT&page=0&size=20"));
        await click("Clear filters");
        await waitFor(() => expect(calls.at(-1).search).toBe("?page=0&size=20"));
        expect(screen.getByLabelText("Agreed to")).toHaveValue("");
    });

    it("marks dues paid, and unpaid only after confirming", async () => {
        storeSession(ADMIN);
        let current = membership();
        const calls = fakeApi({
            "GET /users/me": admin, "GET /admin/members/5": () => detail(current),
            "POST /admin/members/5/membership/mark-paid": () => (current = paid),
            "POST /admin/members/5/membership/mark-unpaid": () => (current = membership()),
        });
        renderSite("/admin/members/5");
        await userEvent.click(await screen.findByRole("button", { name: /^Mark paid/ }));
        expect(await screen.findByText(/Marked as paid/)).toBeInTheDocument();

        await userEvent.click(await screen.findByRole("button", { name: "Mark unpaid" }));
        expect(keys(calls)).not.toContain("POST /admin/members/5/membership/mark-unpaid");
        await click("Yes, mark unpaid");
        expect(await screen.findByText(/Marked as unpaid/)).toBeInTheDocument();
    });

    it("shows why an action was refused", async () => {
        storeSession(ADMIN);
        fakeApi({
            "GET /users/me": admin, "GET /admin/members/5": detail(membership()),
            "POST /admin/members/5/membership/mark-paid": [409, { message: "Already paid" }],
        });
        renderSite("/admin/members/5");
        await userEvent.click(await screen.findByRole("button", { name: /^Mark paid/ }));
        expect(await screen.findByText("Already paid")).toBeInTheDocument();
    });
});
