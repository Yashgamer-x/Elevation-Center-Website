import { screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { fakeApi, renderSite, storeSession } from "./helpers";

const maria = {
    firstName: "Maria", lastName: "Lopez", memberType: "MANUFACTURING_EMPLOYEE", organization: "Acme Precision Machining",
};
const sam = { firstName: "Sam", lastName: "Rivera", memberType: null, organization: null };

const list = (ambassadors, changes) => ({
    ambassadors, page: 0, size: 24, totalAmbassadors: ambassadors.length, totalPages: ambassadors.length ? 1 : 0, ...changes,
});
const cardOf = async (name) => (await screen.findByRole("heading", { name })).closest("li");

describe("the Ambassador page", () => {
    it("shows name, occupation and organization to a visitor, without signing in", async () => {
        const calls = fakeApi({ "GET /ambassadors": list([maria]) });
        renderSite("/ambassadors");
        const card = await cardOf("Maria Lopez");
        expect(within(card).getByText("Manufacturing employee")).toBeInTheDocument();
        expect(within(card).getByText("Acme Precision Machining")).toBeInTheDocument();
        expect(within(card).getByText("ML")).toBeInTheDocument();
        expect(calls).toHaveLength(1);
        expect(calls[0]).toMatchObject({ search: "?page=0&size=24", authorization: undefined });
        expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();
    });

    it("shows only the name of someone who agreed to only that", async () => {
        fakeApi({ "GET /ambassadors": list([sam]) });
        renderSite("/ambassadors");
        expect((await cardOf("Sam Rivera")).textContent).toBe("SRSam Rivera");
    });

    it("leaves out the occupation of someone who chose Other", async () => {
        fakeApi({ "GET /ambassadors": list([{ ...maria, memberType: "OTHER" }]) });
        renderSite("/ambassadors");
        expect((await cardOf("Maria Lopez")).textContent).toBe("MLMaria LopezAcme Precision Machining");
    });

    it("adds the next page below the first", async () => {
        const calls = fakeApi({
            "GET /ambassadors": ({ search }) =>
                search.startsWith("?page=0") ? list([maria], { totalPages: 2 }) : list([sam], { page: 1, totalPages: 2 }),
        });
        renderSite("/ambassadors");
        await userEvent.click(await screen.findByRole("button", { name: "Show more" }));
        await cardOf("Sam Rivera");
        expect(screen.getByRole("heading", { name: "Maria Lopez" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "Show more" })).not.toBeInTheDocument();
        expect(calls.map((call) => call.search)).toEqual(["?page=0&size=24", "?page=1&size=24"]);
    });

    it("says so when nobody is listed", async () => {
        fakeApi({ "GET /ambassadors": list([]) });
        renderSite("/ambassadors");
        expect(await screen.findByText(/Nobody is listed yet/)).toBeInTheDocument();
    });

    it("explains a failure and can try again", async () => {
        let answer = "offline";
        fakeApi({ "GET /ambassadors": () => answer });
        renderSite("/ambassadors");
        expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
        expect(screen.queryByText(/Nobody is listed yet/)).not.toBeInTheDocument();
        answer = list([maria]);
        await userEvent.click(screen.getByRole("button", { name: "Try again" }));
        await cardOf("Maria Lopez");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("tells visitors to join, and members where to turn it on", async () => {
        fakeApi({ "GET /ambassadors": list([]) });
        const { unmount } = renderSite("/ambassadors");
        expect(screen.getByRole("link", { name: "Join the program" })).toHaveAttribute("href", "/#join");
        unmount();
        storeSession();
        renderSite("/ambassadors");
        expect(await screen.findByRole("link", { name: "Turn it on in your settings" })).toHaveAttribute("href", "/settings");
    });

    it("is linked from the home page, and its header leads back to the home page's sections", async () => {
        fakeApi({ "GET /ambassadors": list([maria]) });
        renderSite("/");
        expect(screen.getByRole("link", { name: "Our Ambassadors" })).toHaveAttribute("href", "/ambassadors");
        await userEvent.click(screen.getByRole("link", { name: "Ambassadors" }));
        await cardOf("Maria Lopez");
        expect(within(screen.getByRole("navigation")).getByRole("link", { name: "How it works" })).toHaveAttribute("href", "/#how");
    });
});
