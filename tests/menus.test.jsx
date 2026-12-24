import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { admin, fakeApi, renderSite, storeSession } from "./helpers";

// jsdom does not know the width of the screen, so these tests look at the state of the menu, not at what is visible.
describe("the menu of the public pages", () => {
    const button = () => screen.getByRole("button", { name: "Menu" });
    const menu = () => within(screen.getByRole("navigation", { name: "Main" }));

    beforeEach(async () => {
        renderSite("/");
        await userEvent.click(button());
        expect(button()).toHaveAttribute("aria-expanded", "true");
    });

    it("closes with its button", async () => {
        await userEvent.click(button());
        expect(button()).toHaveAttribute("aria-expanded", "false");
    });

    it("closes after a link is chosen", async () => {
        await userEvent.click(menu().getByRole("link", { name: "Membership" }));
        expect(screen.getByTestId("address")).toHaveTextContent("/#membership");
        expect(button()).toHaveAttribute("aria-expanded", "false");
    });

    it("closes on Escape and gives the focus back", async () => {
        await userEvent.tab();
        expect(menu().getByRole("link", { name: "Why manufacturing" })).toHaveFocus();
        await userEvent.keyboard("{Escape}");
        expect(button()).toHaveAttribute("aria-expanded", "false");
        expect(button()).toHaveFocus();
    });

    it("closes on a click next to it", async () => {
        await userEvent.click(screen.getByRole("main"));
        expect(button()).toHaveAttribute("aria-expanded", "false");
    });

    it("closes when the Tab key leaves it", async () => {
        menu().getByRole("link", { name: "Join" }).focus();
        await userEvent.tab();
        await waitFor(() => expect(button()).toHaveAttribute("aria-expanded", "false"));
    });
});

it("the menu of the signed-in pages leads everywhere, since phones show no other links", async () => {
    storeSession({ roles: admin.roles });
    fakeApi({ "GET /users/me": admin });
    renderSite("/dashboard");
    const button = await screen.findByRole("button", { name: /profile menu/ });
    await userEvent.click(button);

    const menu = within(button.parentElement);
    expect(menu.getAllByRole("link").map((link) => link.textContent))
        .toEqual(["Dashboard", "Members", "Contacts", "Events", "Settings", "Main website"]);
    expect(menu.getByRole("link", { name: "Dashboard" })).toHaveAttribute("aria-current", "page");

    await userEvent.click(menu.getByRole("link", { name: "Settings" }));
    expect(screen.getByTestId("address")).toHaveTextContent("/settings");
});
