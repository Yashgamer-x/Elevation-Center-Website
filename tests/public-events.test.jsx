import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi, renderSite, storeSession } from "./helpers";

const tour = {
    id: 12, title: "Tour of Acme", format: "PLANT_EXPERIENCE", description: "Walk the shop floor.", host: "Acme",
    location: "West Haven, CT", startsAt: "2098-03-18T22:00:00Z", capacity: 25,
    plusRegistrationOpensAt: "2098-02-01T14:00:00Z", registrationOpensAt: "2098-02-04T14:00:00Z", cancelled: false,
};
const evening = { ...tour, id: 13, title: "Evening", format: "GATHERING", plusRegistrationOpensAt: null };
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
        fakeApi({ "GET /events/13": evening });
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
