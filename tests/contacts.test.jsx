import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { admin, fakeApi, keys, member, renderSite, storeSession } from "./helpers";

const ADMIN = { roles: ["ROLE_ADMIN", "ROLE_USER"] };
const sam = {
    userId: 5, firstName: "Sam", lastName: "Petrova", email: "sam@example.com", memberType: "EDUCATOR",
    organization: "Central High", options: ["SPEAK_AT_SCHOOLS_OR_EVENTS", "MENTOR_STUDENTS"], tier: "AMBASSADOR",
    status: "ACTIVE", registeredAt: "2026-12-01T12:00:00Z",
};
const rosa = { ...sam, userId: 6, firstName: "Rosa", memberType: null, options: [], tier: null, status: null };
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
        const other = screen.getByRole("link", { name: "Rosa Petrova" }).closest("tr");
        expect(other).toHaveTextContent("Not given");
        expect(other).toHaveTextContent("Nothing checked");
        expect(other).toHaveTextContent("No membership");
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
