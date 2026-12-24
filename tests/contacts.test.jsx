import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { connecticutToday, formatContactDay, mailtoLink, validateContactRecord } from "../app/utils/contactRecords";
import { admin, fakeApi, keys, member, membership, profile, renderSite, storeSession } from "./helpers";

const ADMIN = { roles: ["ROLE_ADMIN", "ROLE_USER"] };
const sam = {
    userId: 5, firstName: "Sam", lastName: "Petrova", email: "sam@example.com", memberType: "EDUCATOR",
    organization: "Central High", options: ["SPEAK_AT_SCHOOLS_OR_EVENTS", "MENTOR_STUDENTS"], tier: "AMBASSADOR",
    status: "ACTIVE", lastContactedOn: "2026-03-01", registeredAt: "2026-12-01T12:00:00Z",
};
const rosa = { ...sam, userId: 6, firstName: "Rosa", memberType: null, options: [], tier: null, status: null, lastContactedOn: null };
const list = (contacts, changes) => ({ contacts, page: 0, size: 20, totalContacts: contacts.length, totalPages: 1, ...changes });

describe("contacts", () => {
    it("shows who can be contacted and what about", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({ "GET /users/me": admin, "GET /admin/contacts": list([sam, rosa]) });
        renderSite("/admin/contacts");

        const row = (await screen.findByRole("link", { name: "Sam Petrova" })).closest("tr");
        expect(calls.at(-1).search).toBe("?page=0&size=20");
        expect(within(row).getAllByRole("listitem").map((item) => item.textContent))
            .toEqual(["Mentor students", "Speak at schools or events"]);
        expect(row).toHaveTextContent("sam@example.com");
        expect(row).toHaveTextContent("Educator");
        expect(row).toHaveTextContent("Central High");
        expect(row).toHaveTextContent("Active");
        expect(row).toHaveTextContent("Mar 1, 2026");
        const other = screen.getByRole("link", { name: "Rosa Petrova" }).closest("tr");
        expect(other).toHaveTextContent("Not given");
        expect(other).toHaveTextContent("Nothing checked");
        expect(other).toHaveTextContent("No membership");
        expect(other).toHaveTextContent("Never");
        expect(screen.getByRole("link", { name: "Contacts" })).toHaveAttribute("href", "/admin/contacts");
    });

    it("filters and sorts together, and clearing the filters keeps the order", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({ "GET /users/me": admin, "GET /admin/contacts": list([sam]) });
        renderSite("/admin/contacts?page=3");
        await userEvent.selectOptions(await screen.findByLabelText("Interested in"), "Mentor students");
        await userEvent.selectOptions(screen.getByLabelText("Sort by"), "Employer or school");
        await userEvent.type(screen.getByLabelText("Name, email or organization"), "acme{Enter}");
        await waitFor(() => expect(calls.at(-1).search)
            .toBe("?option=MENTOR_STUDENTS&search=acme&sort=ORGANIZATION&page=0&size=20"));
        await userEvent.click(screen.getByRole("button", { name: "Clear filters" }));
        await waitFor(() => expect(calls.at(-1).search).toBe("?sort=ORGANIZATION&page=0&size=20"));
        expect(screen.queryByRole("button", { name: "Waiting for payment" })).not.toBeInTheDocument();
    });

    it("finds who has not been contacted, longest ago first", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({ "GET /users/me": admin, "GET /admin/contacts": list([rosa]) });
        renderSite("/admin/contacts");
        await userEvent.selectOptions(await screen.findByLabelText("Contacted"), "Not in 90 days");
        await userEvent.selectOptions(screen.getByLabelText("Sort by"), "Last contacted, longest ago first");
        await waitFor(() => expect(calls.at(-1).search).toBe("?contacted=NOT_IN_90_DAYS&sort=LONGEST_AGO&page=0&size=20"));
    });

    it("records a contact from the list, then loads the list again", async () => {
        storeSession(ADMIN);
        let refused = true;
        const calls = fakeApi({
            "GET /users/me": admin, "GET /admin/contacts": list([sam, rosa]),
            "POST /admin/contacts/5/records": () => (refused ? [409, { message: "Not agreed" }] : [201, {}]),
        });
        renderSite("/admin/contacts");
        await userEvent.click(await screen.findByRole("button", { name: "Record contact with Sam Petrova" }));
        const save = screen.getByRole("button", { name: "Save" });
        await userEvent.click(save);
        expect(screen.getByText("Choose how you contacted them.")).toBeInTheDocument();
        expect(screen.getByLabelText("How")).toHaveFocus();
        expect(keys(calls)).not.toContain("POST /admin/contacts/5/records");

        await userEvent.selectOptions(screen.getByLabelText("How"), "In person");
        await userEvent.type(screen.getByLabelText("Note"), " Met at the gathering. ");
        await userEvent.click(save);
        expect(await screen.findByRole("alert")).toHaveTextContent("Not agreed");
        expect(calls.at(-1).body).toEqual({ contactedOn: connecticutToday(), method: "IN_PERSON", note: "Met at the gathering." });

        refused = false;
        await userEvent.click(screen.getByRole("button", { name: "Save" }));
        expect(await screen.findByText("Recorded the contact with Sam Petrova.")).toBeInTheDocument();
        await waitFor(() => expect(calls.at(-1).key).toBe("GET /admin/contacts"));
        expect(screen.queryByRole("button", { name: "Save" })).not.toBeInTheDocument();
    });

    it("opens an email to one person in the admin's own email app", async () => {
        storeSession(ADMIN);
        fakeApi({ "GET /users/me": admin, "GET /admin/contacts": list([sam]) });
        renderSite("/admin/contacts");
        expect(await screen.findByRole("link", { name: "Email Sam Petrova" })).toHaveAttribute("href", "mailto:sam@example.com");
        expect(mailtoLink("a?b&c@example.com")).toBe("mailto:a%3Fb%26c@example.com");
    });

    it("copies the addresses of everyone who matches the filters, on all pages", async () => {
        storeSession(ADMIN);
        const user = userEvent.setup(); // gives the page a clipboard
        const calls = fakeApi({
            "GET /users/me": admin, "GET /admin/contacts": list([sam], { totalContacts: 41, totalPages: 3 }),
            "GET /admin/contacts/emails": { emails: ["sam@example.com", "rosa@example.com"] },
        });
        renderSite("/admin/contacts?option=MENTOR_STUDENTS&sort=NEWEST&page=1");
        await user.click(await screen.findByRole("button", { name: "Copy 41 email addresses" }));
        expect(await screen.findByText(/^Copied 2 email addresses\. Paste them into Bcc/)).toBeInTheDocument();
        expect(calls.at(-1).search).toBe("?option=MENTOR_STUDENTS");
        expect(await navigator.clipboard.readText()).toBe("sam@example.com; rosa@example.com");

        await user.selectOptions(screen.getByLabelText("Contacted"), "Never");
        await waitFor(() => expect(screen.queryByText(/^Copied 2/)).not.toBeInTheDocument());
    });

    it("shows the addresses when the browser refuses to copy, and says when the API fails", async () => {
        storeSession(ADMIN);
        const user = userEvent.setup();
        vi.spyOn(navigator.clipboard, "writeText").mockRejectedValue(new Error("Not allowed"));
        let answer = [500, { message: "Something went wrong" }];
        fakeApi({
            "GET /users/me": admin, "GET /admin/contacts": list([sam]), "GET /admin/contacts/emails": () => answer,
        });
        renderSite("/admin/contacts");
        await user.click(await screen.findByRole("button", { name: "Copy 1 email address" }));
        expect(await screen.findByRole("alert")).toBeInTheDocument();
        answer = { emails: ["sam@example.com"] };
        await user.click(screen.getByRole("button", { name: "Copy 1 email address" }));
        expect(await screen.findByLabelText(/did not allow copying/)).toHaveValue("sam@example.com");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("has nothing to copy when nobody matches", async () => {
        storeSession(ADMIN);
        fakeApi({ "GET /users/me": admin, "GET /admin/contacts": list([]) });
        renderSite("/admin/contacts");
        expect(await screen.findByRole("button", { name: "Copy 0 email addresses" })).toBeDisabled();
    });

    it("goes through the pages with the same filters", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({ "GET /users/me": admin, "GET /admin/contacts": list([sam], { totalContacts: 21, totalPages: 2 }) });
        renderSite("/admin/contacts?memberType=EDUCATOR");
        await userEvent.click(await screen.findByRole("button", { name: "Next" }));
        await waitFor(() => expect(calls.at(-1).search).toBe("?memberType=EDUCATOR&page=1&size=20"));
    });

    it("offers a retry, and says when nobody matches", async () => {
        storeSession(ADMIN);
        let answer = [500, { message: "Something went wrong" }];
        fakeApi({ "GET /users/me": admin, "GET /admin/contacts": () => answer });
        renderSite("/admin/contacts");
        expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong");
        answer = list([]);
        await userEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByText("No contacts match these filters.")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("refuses a member without asking the server", async () => {
        storeSession();
        const calls = fakeApi({ "GET /users/me": member });
        renderSite("/admin/contacts");
        expect(await screen.findByText("Admins only")).toBeInTheDocument();
        expect(keys(calls).filter((key) => key.includes("/admin/"))).toEqual([]);
    });
});

describe("contact history", () => {
    const detail = (changes) => ({
        userId: 5, firstName: "Sam", lastName: "Lee", email: "sam@school.edu", role: "USER", enabled: true, accountNonLocked: true,
        createdAt: "2026-12-01T12:00:00Z", updatedAt: "2026-12-01T12:00:00Z", memberships: [membership()], profile: profile(), events: [], ...changes,
    });
    const call = { id: 3, contactedOn: "2026-03-01", method: "PHONE", note: "Wants to mentor.", recordedBy: "Ada Admin", createdAt: "2026-03-01T12:00:00Z" };

    it("shows each contact, and deletes one only after confirming", async () => {
        storeSession(ADMIN);
        let records = [call, { ...call, id: 2, contactedOn: "2026-02-01", method: "EMAIL", note: null, recordedBy: null }];
        const calls = fakeApi({
            "GET /users/me": admin, "GET /admin/members/5": detail(), "GET /admin/contacts/5/records": () => [200, records],
            "DELETE /admin/contacts/5/records/3": () => { records = records.slice(1); return [204]; },
        });
        renderSite("/admin/members/5");
        expect(await screen.findByText("Mar 1, 2026, Phone")).toBeInTheDocument();
        expect(screen.getByText("Wants to mentor.")).toBeInTheDocument();
        expect(screen.getByText("Recorded by Ada Admin")).toBeInTheDocument();
        expect(screen.getByText("Recorded by a deleted account")).toBeInTheDocument();

        await userEvent.click(screen.getByRole("button", { name: "Delete the contact of Mar 1, 2026" }));
        expect(keys(calls)).not.toContain("DELETE /admin/contacts/5/records/3");
        await userEvent.click(screen.getByRole("button", { name: "Yes, delete" }));
        await waitFor(() => expect(screen.queryByText("Mar 1, 2026, Phone")).not.toBeInTheDocument());
        expect(screen.getByText("Feb 1, 2026, Email")).toBeInTheDocument();
    });

    it("adds a contact on the member's page", async () => {
        storeSession(ADMIN);
        let records = [];
        fakeApi({
            "GET /users/me": admin, "GET /admin/members/5": detail(), "GET /admin/contacts/5/records": () => [200, records],
            "POST /admin/contacts/5/records": ({ body }) => { records = [{ ...call, ...body }]; return [201, records[0]]; },
        });
        renderSite("/admin/members/5");
        expect(await screen.findByText("Nobody has recorded contacting this member yet.")).toBeInTheDocument();
        await userEvent.click(screen.getByRole("button", { name: "Record a contact" }));
        await userEvent.selectOptions(screen.getByLabelText("How"), "Email");
        await userEvent.click(screen.getByRole("button", { name: "Save" }));
        expect(await screen.findByText(`${formatContactDay(connecticutToday())}, Email`)).toBeInTheDocument();
    });

    it("does not offer it for someone who never agreed", async () => {
        storeSession(ADMIN);
        const calls = fakeApi({ "GET /users/me": admin, "GET /admin/members/5": detail({ profile: null }) });
        renderSite("/admin/members/5");
        expect(await screen.findByText("This member has not agreed to be contacted.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Record a contact" })).not.toBeInTheDocument();
        expect(keys(calls)).not.toContain("GET /admin/contacts/5/records");
    });

    it("checks the date and note as the API does", () => {
        const check = (changes) => Object.keys(validateContactRecord(
            { contactedOn: "2026-03-01", method: "Email", note: "", ...changes }, "2026-03-01"));
        expect(check({})).toEqual([]);
        expect(check({ contactedOn: "2026-03-02" })).toEqual(["contactedOn"]);
        expect(check({ contactedOn: "0202-03-01" })).toEqual(["contactedOn"]);
        expect(check({ contactedOn: "", method: "", note: "x".repeat(1001) })).toEqual(["contactedOn", "method", "note"]);
    });
});
