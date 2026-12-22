import { fireEvent, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { closedReason, suggestedDates, toEventForm, toEventRequest, validateEvent } from "../app/utils/eventForm";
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
    plusRegistrationOpensAt: "2098-02-01T14:00:00Z", registrationOpensAt: "2098-02-04T14:00:00Z", cancelledAt: null, registered: 18,
};
const page = (events, changes) => ({ events, page: 0, size: 20, totalEvents: events.length, totalPages: 1, ...changes });

function signInAsAdmin(routes) {
    storeSession({ roles: ["ROLE_ADMIN"] });
    return fakeApi({ "GET /users/me": admin, ...routes });
}

// userEvent cannot type into a date input piece by piece, so the whole value is set at once.
const setDate = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

describe("the Events page", () => {
    it.each(["/admin/events", "/admin/events/new", "/admin/events/12", "/admin/events/12/registrations"])("%s refuses a member without asking the server", async (path) => {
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

describe("one event", () => {
    const cancelled = { ...saved, cancelledAt: "2098-01-10T15:30:00Z" };
    const ONE = "GET /admin/events/12";

    it("is closed once it is cancelled or has started", () => {
        const start = Date.parse(saved.startsAt);
        expect(closedReason(saved, start - 1)).toBe("");
        expect(closedReason(saved, start)).toMatch(/already started/);
        expect(closedReason(cancelled, start - 1)).toMatch(/is cancelled/);
    });

    it("comes out of the form as it went in", () => {
        for (const event of [saved, { ...saved, plusRegistrationOpensAt: null }]) {
            const { id, cancelledAt, registered, ...details } = event;
            const request = toEventRequest(toEventForm(event));
            for (const [field, value] of Object.entries(request)) {
                expect(typeof value === "string" ? value.replace(".000Z", "Z") : value).toEqual(details[field]);
            }
            expect(Object.keys(request).sort()).toEqual(Object.keys(details).sort());
        }
    });

    it("can be changed from the list", async () => {
        const calls = signInAsAdmin({
            "GET /admin/events": page([saved]), [ONE]: saved,
            "PUT /admin/events/12": ({ body }) => ({ ...saved, ...body }),
        });
        renderSite("/admin/events");
        await userEvent.click(await screen.findByRole("link", { name: "Tour of Acme" }));
        const title = await screen.findByLabelText("Title");
        await userEvent.clear(title);
        await userEvent.type(title, "Tour of Zenith");
        setDate("Starts", "2098-04-18T18:00");
        await userEvent.click(screen.getByRole("button", { name: "Save changes" }));
        expect(await screen.findByText("Tour of Zenith was updated.")).toBeInTheDocument();
        expect(calls.find((call) => call.key === "PUT /admin/events/12").body).toMatchObject({
            title: "Tour of Zenith", startsAt: "2098-04-18T22:00:00.000Z", capacity: 25,
            // Moving the event never moves dates that were saved before.
            registrationOpensAt: "2098-02-04T14:00:00.000Z", plusRegistrationOpensAt: "2098-02-01T14:00:00.000Z",
        });
    });

    it("is cancelled only after asking again", async () => {
        const calls = signInAsAdmin({
            [ONE]: saved, "POST /admin/events/12/cancel": cancelled, "GET /admin/events": page([cancelled]),
        });
        renderSite("/admin/events/12");
        await userEvent.click(await screen.findByRole("button", { name: "Cancel event" }));
        await userEvent.click(screen.getByRole("button", { name: "Keep event" }));
        expect(keys(calls)).not.toContain("POST /admin/events/12/cancel");
        await userEvent.click(screen.getByRole("button", { name: "Cancel event" }));
        await userEvent.click(screen.getByRole("button", { name: "Yes, cancel it for good" }));
        expect(await screen.findByText("Tour of Acme was cancelled.")).toBeInTheDocument();
        expect(await screen.findByText("Cancelled")).toBeInTheDocument();
    });

    it("is deleted only after asking again", async () => {
        const calls = signInAsAdmin({
            [ONE]: saved, "DELETE /admin/events/12": [204], "GET /admin/events": page([], { totalPages: 0 }),
        });
        renderSite("/admin/events/12");
        await userEvent.click(await screen.findByRole("button", { name: "Delete event" }));
        expect(screen.getByRole("button", { name: "Keep event" })).toHaveFocus();
        expect(keys(calls)).not.toContain("DELETE /admin/events/12");
        await userEvent.click(screen.getByRole("button", { name: "Yes, delete it for good" }));
        expect(await screen.findByText("Tour of Acme was deleted.")).toBeInTheDocument();
        expect(await screen.findByText("No events yet.")).toBeInTheDocument();
    });

    it("shows why the server refused to cancel", async () => {
        signInAsAdmin({ [ONE]: saved, "POST /admin/events/12/cancel": [409, { message: "Already started" }] });
        renderSite("/admin/events/12");
        await userEvent.click(await screen.findByRole("button", { name: "Cancel event" }));
        await userEvent.click(screen.getByRole("button", { name: "Yes, cancel it for good" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Already started");
        expect(address()).toBe("/admin/events/12");
    });

    it.each([
        ["cancelled", cancelled, /is cancelled/],
        ["started", { ...saved, startsAt: "2026-01-10T15:30:00Z" }, /already started/],
    ])("only shows the details of a %s event", async (_, event, reason) => {
        signInAsAdmin({ [ONE]: event });
        renderSite("/admin/events/12");
        expect(await screen.findByText(reason)).toBeInTheDocument();
        expect(screen.getByText("Walk the shop floor.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Save|Cancel/ })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Delete event" })).toBeInTheDocument();
    });

    it("says so when it does not exist", async () => {
        signInAsAdmin({ [ONE]: [404, { message: "No event with id 12" }] });
        renderSite("/admin/events/12");
        expect(await screen.findByRole("alert")).toHaveTextContent("No event with id 12");
    });
});

describe("who registered", () => {
    const LIST = "GET /admin/events/12/registrations";
    const maria = {
        userId: 7, firstName: "Maria", lastName: "Lopez", email: "maria@example.com", tier: "AMBASSADOR_PLUS",
        registeredAt: "2098-02-01T15:00:00Z", attendedAt: null,
    };
    const people = (members, changes) => ({
        members, attended: 0, checkInOpen: false, page: 0, size: 50, totalMembers: members.length, totalPages: 1, ...changes,
    });

    it("opens from the count in the list", async () => {
        signInAsAdmin({
            "GET /admin/events": page([saved]), "GET /admin/events/12": saved,
            [LIST]: people([maria, { ...maria, userId: 8, firstName: "Ben", tier: null }]),
        });
        renderSite("/admin/events");
        await userEvent.click(await screen.findByRole("link", { name: "18 of 25 registered for Tour of Acme" }));
        expect(await screen.findByRole("heading", { name: "Who registered for Tour of Acme" })).toBeInTheDocument();
        expect(screen.getByText("18 of 25 places taken.")).toBeInTheDocument();
        const row = screen.getByRole("link", { name: "Maria Lopez" }).closest("tr");
        expect(row).toHaveTextContent(/maria@example.com.*Ambassador Plus.*Feb 1, 2098, 10:00.AM/);
        expect(screen.getByRole("link", { name: "Maria Lopez" })).toHaveAttribute("href", "/admin/members/7");
        expect(screen.getByRole("link", { name: "Ben Lopez" }).closest("tr")).toHaveTextContent("None");
        expect(screen.getByText("You can check members in here on the day of the event.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /Check in/ })).not.toBeInTheDocument();
    });

    it("opens from the event, also a cancelled one, and says so when nobody registered", async () => {
        signInAsAdmin({
            "GET /admin/events/12": { ...saved, registered: 0, cancelledAt: "2098-01-10T15:30:00Z" },
            [LIST]: people([], { totalPages: 0 }),
        });
        renderSite("/admin/events/12");
        await userEvent.click(await screen.findByRole("link", { name: "See who registered" }));
        expect(await screen.findByText("Nobody is registered.")).toBeInTheDocument();
        expect(screen.getByText(/This event is cancelled/)).toBeInTheDocument();
    });

    it("goes through the pages", async () => {
        const calls = signInAsAdmin({
            "GET /admin/events/12": saved,
            [LIST]: ({ search }) => people([maria], { page: search.includes("page=1") ? 1 : 0, totalMembers: 51, totalPages: 2 }),
        });
        renderSite("/admin/events/12/registrations");
        await userEvent.click(await screen.findByRole("button", { name: "Next" }));
        expect(await screen.findByText(/Page 2 of 2/)).toBeInTheDocument();
        expect(calls.findLast(({ key }) => key === LIST).search).toBe("?page=1&size=50");
    });

    it("can try again when the list fails", async () => {
        let up = false;
        signInAsAdmin({ "GET /admin/events/12": saved, [LIST]: () => (up ? people([maria]) : "offline") });
        renderSite("/admin/events/12/registrations");
        await screen.findByRole("alert");
        up = true;
        await userEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByText("Maria Lopez")).toBeInTheDocument();
    });

    const ATTENDANCE = "/admin/events/12/registrations/7/attendance";
    const checkIn = { name: "Check in Maria Lopez" };

    it("checks a member in and undoes it", async () => {
        let attendedAt = null;
        const calls = signInAsAdmin({
            "GET /admin/events/12": saved,
            [LIST]: () => people([{ ...maria, attendedAt }], { checkInOpen: true, attended: attendedAt ? 5 : 4 }),
            [`PUT ${ATTENDANCE}`]: () => { attendedAt = "2098-03-18T21:48:00Z"; return { ...maria, attendedAt }; },
            [`DELETE ${ATTENDANCE}`]: () => { attendedAt = null; return maria; },
        });
        renderSite("/admin/events/12/registrations");
        await userEvent.click(await screen.findByRole("button", checkIn));
        expect(await screen.findByText(/In at 5:48.PM/)).toBeInTheDocument();
        expect(screen.getByText("5 of 18 checked in.")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Undo check-in of Maria Lopez" }));
        expect(await screen.findByRole("button", checkIn)).toBeEnabled();
        expect(screen.getByText("4 of 18 checked in.")).toBeInTheDocument();
        expect(keys(calls).filter((key) => key.endsWith("attendance"))).toEqual([`PUT ${ATTENDANCE}`, `DELETE ${ATTENDANCE}`]);
    });

    it("says why a check-in did not work, and shows the list as it is now", async () => {
        let cancelled = false;
        signInAsAdmin({
            "GET /admin/events/12": saved,
            [LIST]: () => people(cancelled ? [] : [maria], { checkInOpen: true }),
            [`PUT ${ATTENDANCE}`]: () => { cancelled = true; return [404, { message: "This member is not registered for the event." }]; },
        });
        renderSite("/admin/events/12/registrations");
        await userEvent.click(await screen.findByRole("button", checkIn));
        expect(await screen.findByRole("alert")).toHaveTextContent("Maria Lopez: This member is not registered for the event.");
        expect(screen.getByText("Nobody is registered.")).toBeInTheDocument();
    });

    it("finds someone by name, from the first page", async () => {
        const calls = signInAsAdmin({
            "GET /admin/events/12": saved,
            [LIST]: ({ search }) => people(search.includes("search=zoe") ? [] : [maria], { totalPages: 2 }),
        });
        renderSite("/admin/events/12/registrations");
        await userEvent.click(await screen.findByRole("button", { name: "Next" }));
        await userEvent.type(screen.getByLabelText("Name or email"), " zoe {Enter}");
        expect(await screen.findByText("Nobody on this list matches your search.")).toBeInTheDocument();
        expect(calls.findLast(({ key }) => key === LIST).search).toBe("?page=0&size=50&search=zoe");
        await userEvent.click(screen.getByRole("button", { name: "Show everyone" }));
        expect(await screen.findByText("Maria Lopez")).toBeInTheDocument();
        expect(screen.getByLabelText("Name or email")).toHaveValue("");
    });
});
