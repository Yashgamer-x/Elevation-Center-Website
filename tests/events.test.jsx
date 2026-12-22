import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { suggestedDates, toEventRequest, validateEvent } from "../app/utils/eventForm";
import { formatEventTime, fromConnecticutInput, toConnecticutInput } from "../app/utils/eventTime";
import { admin, fakeApi, keys, member, renderSite, storeSession } from "./helpers";

const address = () => screen.getByTestId("address").textContent;

describe("Connecticut time", () => {
    it.each([
        ["winter", "2027-02-04T09:00", "2027-02-04T14:00:00.000Z"],
        ["summer", "2027-07-01T18:30", "2027-07-01T22:30:00.000Z"],
        ["midnight", "2027-01-01T00:00", "2027-01-01T05:00:00.000Z"],
        ["just before the clocks go forward", "2027-03-14T01:59", "2027-03-14T06:59:00.000Z"],
        ["just after", "2027-03-14T03:00", "2027-03-14T07:00:00.000Z"],
        ["the hour that happens twice, first time", "2027-11-07T01:30", "2027-11-07T05:30:00.000Z"],
        ["after the clocks go back", "2027-11-07T02:00", "2027-11-07T07:00:00.000Z"],
    ])("%s", (_, input, moment) => {
        expect(fromConnecticutInput(input)).toBe(moment);
        expect(toConnecticutInput(moment)).toBe(input);
    });

    it.each(["", "2027-03-14T02:30", "2027-02-30T09:00", "2027-13-01T09:00", "0227-03-18T09:00", "tomorrow"])(
        "refuses %j, which is not a real time", (input) => expect(fromConnecticutInput(input)).toBeNull());

    it("is what people see", () => {
        expect(formatEventTime("2027-03-18T22:00:00Z").replace(/\s/g, " ")).toBe("Thu, Mar 18, 2027, 6:00 PM");
    });
});

describe("suggested registration dates", () => {
    const today = Date.parse("2026-12-22T15:20:00Z"); // 10:20 in Connecticut

    it("opens 6 weeks before, with a head start only for plant experiences", () => {
        expect(suggestedDates({ format: "Plant experience", startsAt: "2027-03-18T18:00" }, today))
            .toEqual({ registrationOpensAt: "2027-02-04T09:00", plusRegistrationOpensAt: "2027-02-01T09:00" });
        expect(suggestedDates({ format: "Gathering", startsAt: "2027-03-18T18:00" }, today))
            .toEqual({ registrationOpensAt: "2027-02-04T09:00", plusRegistrationOpensAt: "" });
    });

    it.each([
        ["both have passed", "2027-01-15T18:00", "2026-12-22T10:20", ""],
        ["it would have opened this morning", "2027-02-02T18:00", "2026-12-22T10:20", ""],
        ["only the early date has passed", "2027-02-04T18:00", "2026-12-24T09:00", "2026-12-22T10:20"],
    ])("suggests today instead of a past date when %s", (_, startsAt, registrationOpensAt, plusRegistrationOpensAt) => {
        const dates = suggestedDates({ format: "Plant experience", startsAt }, today);
        expect(dates).toEqual({ registrationOpensAt, plusRegistrationOpensAt });
    });

    it.each(["", "2026-12-01T18:00"])("suggests nothing for the start %j", (startsAt) => {
        expect(suggestedDates({ format: "Plant experience", startsAt }, today))
            .toEqual({ registrationOpensAt: "", plusRegistrationOpensAt: "" });
    });
});

const NOW = Date.parse("2026-12-22T12:00:00Z");
const form = (changes) => ({
    title: "Tour of Acme", format: "Plant experience", description: "Walk the shop floor.", host: "Acme",
    location: "West Haven, CT", startsAt: "2027-03-18T18:00", capacity: "25",
    registrationOpensAt: "2027-02-04T09:00", plusRegistrationOpensAt: "2027-02-01T09:00", ...changes,
});

describe("checking an event", () => {
    it("accepts a complete event, with or without early registration", () => {
        expect(validateEvent(form(), NOW)).toEqual({});
        expect(validateEvent(form({ plusRegistrationOpensAt: "" }), NOW)).toEqual({});
        expect(toEventRequest(form({ plusRegistrationOpensAt: "" })).plusRegistrationOpensAt).toBeNull();
    });

    it("accepts registration that opens right away", () => {
        expect(validateEvent(form({ registrationOpensAt: "2026-12-01T09:00", plusRegistrationOpensAt: "" }), NOW)).toEqual({});
    });

    it.each([
        ["title", " "], ["title", "x".repeat(151)], ["description", "x".repeat(2001)], ["host", "x".repeat(151)],
        ["location", "x".repeat(251)], ["format", ""], ["capacity", ""], ["capacity", "0"], ["capacity", "2.5"],
        ["capacity", "-3"], ["capacity", "10001"], ["startsAt", "2026-12-22T06:59"], ["startsAt", "2027-03-14T02:30"],
        ["registrationOpensAt", ""], ["registrationOpensAt", "2027-03-18T18:00"],
        ["plusRegistrationOpensAt", "2027-02-04T09:00"],
    ])("refuses %s: %.20s", (field, value) => {
        expect(Object.keys(validateEvent(form({ [field]: value }), NOW))).toContain(field);
    });
});

const saved = {
    id: 12, title: "Tour of Acme", format: "PLANT_EXPERIENCE", description: "Walk the shop floor.", host: "Acme",
    location: "West Haven, CT", startsAt: "2098-03-18T22:00:00Z", capacity: 25,
    plusRegistrationOpensAt: "2098-02-01T14:00:00Z", registrationOpensAt: "2098-02-04T14:00:00Z",
};
const page = (events, changes) => ({ events, page: 0, size: 20, totalEvents: events.length, totalPages: 1, ...changes });

function signInAsAdmin(routes) {
    storeSession({ roles: ["ROLE_ADMIN"] });
    return fakeApi({ "GET /users/me": admin, ...routes });
}

// userEvent cannot type into a date input piece by piece, so the whole value is set at once.
const setDate = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("the Events page", () => {
    it.each(["/admin/events", "/admin/events/new"])("%s refuses a member without asking the server", async (path) => {
        storeSession();
        const calls = fakeApi({ "GET /users/me": member });
        renderSite(path);
        expect(await screen.findByRole("heading", { name: "Admins only" })).toBeInTheDocument();
        expect(keys(calls).filter((key) => key.includes("/admin/"))).toEqual([]);
    });

    it("lists events in Connecticut time and is linked from the header", async () => {
        signInAsAdmin({ "GET /admin/events": page([saved]) });
        renderSite("/dashboard");
        await userEvent.click(await screen.findByRole("link", { name: "Events" }));
        const row = (await screen.findByText("Tour of Acme")).closest("tr");
        expect(row).toHaveTextContent("Plant experience");
        expect(row).toHaveTextContent(/Mar 18, 2098, 6:00.PM/);
        expect(row).toHaveTextContent(/Ambassador Plus: .*Feb 1, 2098, 9:00.AM/);
        expect(screen.getByText(/1 event ·/)).toBeInTheDocument();
    });

    it("says so when there are none", async () => {
        signInAsAdmin({ "GET /admin/events": page([], { totalPages: 0 }) });
        renderSite("/admin/events");
        expect(await screen.findByText("No events yet.")).toBeInTheDocument();
    });

    it("goes through the pages", async () => {
        const calls = signInAsAdmin({
            "GET /admin/events": ({ search }) => page([saved], { page: search.includes("page=1") ? 1 : 0, totalEvents: 21, totalPages: 2 }),
        });
        renderSite("/admin/events");
        await userEvent.click(await screen.findByRole("button", { name: "Next" }));
        expect(await screen.findByText(/Page 2 of 2/)).toBeInTheDocument();
        expect(calls.at(-1).search).toBe("?page=1&size=20");
    });

    it("can try again when the list fails", async () => {
        let up = false;
        signInAsAdmin({ "GET /admin/events": () => (up ? page([saved]) : "offline") });
        renderSite("/admin/events");
        await screen.findByRole("alert");
        up = true;
        await userEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByText("Tour of Acme")).toBeInTheDocument();
    });
});

describe("the New event form", () => {
    async function fillIn() {
        await userEvent.type(await screen.findByLabelText("Title"), "Tour of Acme");
        await userEvent.selectOptions(screen.getByLabelText("Format"), "Plant experience");
        await userEvent.type(screen.getByLabelText("Description"), "Walk the shop floor.");
        await userEvent.type(screen.getByLabelText("Host"), "Acme");
        await userEvent.type(screen.getByLabelText("Location"), "West Haven, CT");
        setDate("Starts", "2098-03-18T18:00");
        await userEvent.type(screen.getByLabelText("Capacity"), "25");
    }
    const submit = () => userEvent.click(screen.getByRole("button", { name: "Create event" }));

    it("creates an event with the suggested dates", async () => {
        const calls = signInAsAdmin({ "POST /admin/events": [201, saved], "GET /admin/events": page([saved]) });
        renderSite("/admin/events/new");
        await fillIn();
        await submit();
        expect(await screen.findByText("Tour of Acme was created.")).toBeInTheDocument();
        expect(address()).toBe("/admin/events");
        expect(calls.find((call) => call.key === "POST /admin/events").body).toEqual({
            title: "Tour of Acme", format: "PLANT_EXPERIENCE", description: "Walk the shop floor.", host: "Acme",
            location: "West Haven, CT", startsAt: "2098-03-18T22:00:00.000Z", capacity: 25,
            registrationOpensAt: "2098-02-04T14:00:00.000Z", plusRegistrationOpensAt: "2098-02-01T14:00:00.000Z",
        });
    });

    it("never changes a date the admin chose", async () => {
        signInAsAdmin();
        renderSite("/admin/events/new");
        await fillIn();
        setDate("Early registration for Ambassador Plus", "");
        setDate("Starts", "2098-04-18T18:00");
        expect(screen.getByLabelText("Early registration for Ambassador Plus")).toHaveValue("");
        expect(screen.getByLabelText("Registration opens to all members")).toHaveValue("2098-03-07T09:00");
    });

    it("shows what is missing and goes to the first field, without asking the server", async () => {
        const calls = signInAsAdmin();
        renderSite("/admin/events/new");
        await screen.findByLabelText("Title");
        await submit();
        expect(screen.getByLabelText("Title")).toHaveFocus();
        expect(screen.getByLabelText("Title")).toHaveAccessibleDescription("Enter a title.");
        expect(screen.getByText("Enter when it starts.")).toBeInTheDocument();
        expect(keys(calls)).not.toContain("POST /admin/events");
    });

    it("keeps the form when the server refuses", async () => {
        signInAsAdmin({ "POST /admin/events": [422, { validationErrors: { title: "Title is not allowed" } }] });
        renderSite("/admin/events/new");
        await fillIn();
        await submit();
        expect(await screen.findByRole("alert")).toHaveTextContent("Title is not allowed");
        expect(screen.getByLabelText("Title")).toHaveValue("Tour of Acme");
        await waitFor(() => expect(screen.getByRole("button", { name: "Create event" })).toBeEnabled());
    });
});
