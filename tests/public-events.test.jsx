import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi, makeToken, renderSite, storeSession } from "./helpers";

const tour = {
    id: 12, title: "Tour of Acme", format: "PLANT_EXPERIENCE", description: "Walk the shop floor.", host: "Acme",
    location: "West Haven, CT", startsAt: "2098-03-18T22:00:00Z", capacity: 25,
    plusRegistrationOpensAt: "2098-02-01T14:00:00Z", registrationOpensAt: "2098-02-04T14:00:00Z", cancelled: false,
    full: false,
};
const evening = { ...tour, id: 13, title: "Evening", format: "GATHERING", plusRegistrationOpensAt: null };
const none = { registered: false, registeredAt: null, canRegister: false, reason: null, message: null, opensAt: null, placesLeft: 7 };
const open = { ...none, canRegister: true };
const registered = { ...none, registered: true, registeredAt: "2098-02-04T15:00:00Z", placesLeft: 6 };
const list = (events, changes) => ({ events, page: 0, size: 24, totalEvents: events.length, totalPages: 1, ...changes });

describe("the events list", () => {
    it("shows a visitor the upcoming events in Connecticut time, and opens one", async () => {
        const calls = fakeApi({ "GET /events": list([tour]), "GET /events/12": tour });
        renderSite("/events");
        const card = (await screen.findByRole("heading", { name: "Tour of Acme" })).closest("li");
        expect(card).toHaveTextContent(/Mar 18, 2098, 6:00.PM/);
        expect(card).not.toHaveTextContent("Cancelled");
        expect(calls[0]).toMatchObject({ search: "?page=0&size=24", authorization: undefined });
        await userEvent.click(within(card).getByRole("link"));
        expect(await screen.findByText("Walk the shop floor.")).toBeInTheDocument();
    });

    it("marks a cancelled event", async () => {
        fakeApi({ "GET /events": list([{ ...tour, cancelled: true }]) });
        renderSite("/events");
        expect(await screen.findByText("Cancelled")).toBeInTheDocument();
    });

    it("marks a full event, but not when it is cancelled", async () => {
        fakeApi({ "GET /events": list([{ ...tour, full: true }, { ...evening, full: true, cancelled: true }]) });
        renderSite("/events");
        expect(await screen.findAllByText("Full")).toHaveLength(1);
    });

    it("adds the next page without repeating an event", async () => {
        fakeApi({
            "GET /events": ({ search }) =>
                search.startsWith("?page=0") ? list([tour], { totalPages: 2 }) : list([tour, evening], { page: 1, totalPages: 2 }),
        });
        renderSite("/events");
        await userEvent.click(await screen.findByRole("button", { name: "Show more" }));
        await screen.findByRole("heading", { name: "Evening" });
        expect(screen.getAllByRole("heading", { name: "Tour of Acme" })).toHaveLength(1);
        expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();
    });

    it("says so when there are none", async () => {
        fakeApi({ "GET /events": list([], { totalPages: 0 }) });
        renderSite("/events");
        expect(await screen.findByText(/No events are planned/)).toBeInTheDocument();
    });

    it("can try again", async () => {
        let up = false;
        fakeApi({ "GET /events": () => (up ? list([tour]) : "offline") });
        renderSite("/events");
        await screen.findByRole("alert");
        up = true;
        await userEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByRole("heading", { name: "Tour of Acme" })).toBeInTheDocument();
    });

    it("is linked from the home page", async () => {
        fakeApi({ "GET /events": list([tour]) });
        renderSite("/");
        await userEvent.click(screen.getByRole("link", { name: "See upcoming events" }));
        expect(await screen.findByRole("heading", { name: "Upcoming events" })).toBeInTheDocument();
    });
});

describe("the page of an event", () => {
    const main = () => screen.getByRole("main");

    it("shows every detail and when registration opens", async () => {
        fakeApi({ "GET /events/12": tour });
        renderSite("/events/12");
        await screen.findByRole("heading", { name: "Tour of Acme" });
        expect(main()).toHaveTextContent(/Ambassador Plus registrationFrom .*Feb 1, 2098, 9:00.AM/);
        expect(main()).toHaveTextContent(/All members registrationFrom .*Feb 4, 2098, 9:00.AM/);
        expect(main()).toHaveTextContent("Places25");
        expect(within(main()).getByRole("link", { name: "Join the program" })).toBeInTheDocument();
    });

    it("has one registration date without early registration, and does not ask a member to join", async () => {
        storeSession();
        fakeApi({ "GET /events/13": evening, "GET /events/13/registration": open });
        renderSite("/events/13");
        await screen.findByRole("heading", { name: "Evening" });
        expect(main()).not.toHaveTextContent("Ambassador Plus registration");
        expect(within(main()).queryByRole("link", { name: "Join the program" })).not.toBeInTheDocument();
    });

    it.each([
        ["cancelled", { ...tour, cancelled: true }, "This event is cancelled."],
        ["past", { ...tour, startsAt: "2026-01-10T15:30:00Z" }, "This event has already started or is over."],
    ])("says when an event is %s, without registration", async (_, event, text) => {
        fakeApi({ "GET /events/12": event });
        renderSite("/events/12");
        expect(await screen.findByText(text)).toBeInTheDocument();
        expect(main()).not.toHaveTextContent(/regist/i);
    });

    it.each([404, 400])("explains a link that does not work (%i)", async (status) => {
        fakeApi({ "GET /events/12": [status, { message: "No" }] });
        renderSite("/events/12");
        expect(await screen.findByRole("heading", { name: "We could not find this event." })).toBeInTheDocument();
    });

    it("can try again when the server cannot be reached", async () => {
        let up = false;
        fakeApi({ "GET /events/12": () => (up ? tour : "offline") });
        renderSite("/events/12");
        await screen.findByRole("alert");
        up = true;
        await userEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByRole("heading", { name: "Tour of Acme" })).toBeInTheDocument();
    });
});

describe("registering for an event", () => {
    const click = (name) => userEvent.click(screen.getByRole("button", { name }));
    const openPage = (routes, session) => {
        storeSession(session);
        const calls = fakeApi({ "GET /events/12": tour, ...routes });
        renderSite("/events/12");
        return calls;
    };

    it("registers, and cancels only after asking", async () => {
        const calls = openPage({
            "GET /events/12/registration": open,
            "PUT /events/12/registration": registered,
            "DELETE /events/12/registration": open,
        });
        expect(await screen.findByText("7 places left.", { exact: false })).toBeInTheDocument();
        await click("Register");
        expect(await screen.findByText("You are registered.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Register" })).not.toBeInTheDocument();

        await click("Cancel my registration");
        await click("Keep my place");
        expect(calls.some(({ key }) => key.startsWith("DELETE"))).toBe(false);
        await click("Cancel my registration");
        await click("Yes, cancel it");
        expect(await screen.findByRole("button", { name: "Register" })).toBeInTheDocument();
        expect(calls.filter(({ key }) => /^(PUT|DELETE)/.test(key)).every(({ authorization }) => authorization)).toBe(true);
    });

    it.each([
        ["NO_MEMBERSHIP", "Choose a membership"],
        ["FREE_MEMBERSHIP", "Upgrade your membership"],
        ["AWAITING_PAYMENT", "See your membership"],
        ["MEMBERSHIP_LAPSED", "See your membership"],
    ])("links to the dashboard for %s", async (reason, label) => {
        openPage({ "GET /events/12/registration": { ...none, reason, message: "Because." } });
        expect(await screen.findByRole("link", { name: label })).toHaveAttribute("href", "/dashboard");
        expect(screen.getByText(/Because\./)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Register" })).not.toBeInTheDocument();
    });

    it("tells an admin without a membership that they cannot register", async () => {
        openPage({ "GET /events/12/registration": { ...none, reason: "NO_MEMBERSHIP", message: "Because." } },
            { roles: ["ROLE_ADMIN", "ROLE_USER"] });
        expect(await screen.findByText(/Admin accounts have no membership/)).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "Choose a membership" })).not.toBeInTheDocument();
    });

    it("says when registration opens for this member", async () => {
        openPage({ "GET /events/12/registration": {
            ...none, reason: "EARLY_REGISTRATION", message: "Only Plus.", opensAt: "2098-02-04T14:00:00Z",
        } });
        expect(await screen.findByText(/Only Plus\. It opens for you on .*Feb 4, 2098, 9:00.AM, Connecticut time\./)).toBeInTheDocument();
    });

    it("explains when the last place was taken meanwhile", async () => {
        const full = { ...none, reason: "EVENT_FULL", message: "This event is full.", placesLeft: 0 };
        let taken = false;
        openPage({
            "GET /events/12/registration": () => (taken ? full : open),
            "PUT /events/12/registration": () => {
                taken = true;
                return [409, { error: "Conflict", message: "This event is full." }];
            },
        });
        await screen.findByRole("button", { name: "Register" });
        await click("Register");
        expect(await screen.findByText(/This event is full\./)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Register" })).not.toBeInTheDocument();
        expect(screen.getByText("25 (all taken)")).toBeInTheDocument();
    });

    it("keeps the button and shows the error when registering does not work", async () => {
        openPage({ "GET /events/12/registration": open, "PUT /events/12/registration": "offline" });
        await screen.findByRole("button", { name: "Register" });
        await click("Register");
        expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
        expect(screen.getByRole("button", { name: "Register" })).toBeEnabled();
    });

    it("can try again when the registration does not load", async () => {
        let up = false;
        openPage({ "GET /events/12/registration": () => (up ? registered : "offline") });
        await screen.findByRole("alert");
        up = true;
        await click("Try again");
        expect(await screen.findByText("You are registered.")).toBeInTheDocument();
    });

    it("asks to sign in again when the session has ended", async () => {
        openPage({ "GET /events/12/registration": [401, { message: "No" }], "POST /auth/refresh-token": [401, { message: "No" }] });
        expect(await screen.findByRole("link", { name: "Join the program" })).toBeInTheDocument();
    });

    it("brings a visitor back to the event after signing in", async () => {
        fakeApi({
            "GET /events/12": { ...tour, full: true },
            "GET /events/12/registration": registered,
            "POST /auth/login": { accessToken: makeToken(), refreshToken: "refresh-1" },
        });
        renderSite("/events/12");
        expect(await screen.findByText("This event is full.")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("link", { name: "sign in" }));
        await userEvent.type(await screen.findByLabelText("Email address", { selector: "#email" }), "jane@school.edu");
        await userEvent.type(screen.getByLabelText("Password"), "Example@123{Enter}");
        expect(await screen.findByText("You are registered.")).toBeInTheDocument();
        expect(screen.getByTestId("address")).toHaveTextContent("/events/12");
    });
});
