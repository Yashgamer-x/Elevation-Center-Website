import { act, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axe from "axe-core";
import { createRoutesStub, Link, Outlet } from "react-router";
import { describe, expect, it } from "vitest";
import RouteFocus from "../app/components/RouteFocus";
import { admin, devices, fakeApi, member, membership, profile, renderSite, storeSession } from "./helpers";

// axe finds missing labels, names, headings and roles. It cannot see colours here, because jsdom does not draw pages,
// so check the contrast in a real browser, for example with the WAVE extension.
async function problems() {
    const { violations } = await axe.run(document.body, {
        runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "best-practice"],
        rules: { "color-contrast": { enabled: false }, region: { enabled: false } },
    });
    return violations.map(({ id, nodes }) => `${id}: ${nodes.map((node) => node.html).join(" ")}`);
}

const publicEvent = {
    id: 1, title: "Tour", format: "GATHERING", description: "See it.", host: "Acme", location: "Hartford", capacity: 20,
    startsAt: "2999-03-01T22:00:00Z", registrationOpensAt: "2026-12-01T12:00:00Z", cancelled: false, full: false,
};
const active = membership({ status: "ACTIVE" });

describe("axe finds no problems", () => {
    it.each([
        ["/", "The people who believe in"],
        ["/ambassadors", "Meet the people"],
        ["/events", "Upcoming events"],
        ["/events/1", "Tour"],
        ["/accessibility", "for everyone"],
        ["/reset-password#token=x", "Choose a new password"],
        ["/reset-password", "This link does not work"],
        ["/verify-account#token=x", "Did you register?"],
    ])("on %s", async (path, heading) => {
        fakeApi({
            "GET /ambassadors": { ambassadors: [{ firstName: "Maria", lastName: "Lopez", memberType: "EDUCATOR" }], totalPages: 1 },
            "GET /events": { events: [publicEvent], totalPages: 1 },
            "GET /events/1": publicEvent,
        });
        renderSite(path);
        await screen.findByRole("heading", { level: 1, name: new RegExp(heading.replace("?", "\\?")) });
        expect(await problems()).toEqual([]);
    });

    it.each([
        ["/dashboard", member, null, null],
        ["/settings", member, active, profile()],
        ["/admin/members", admin, null, null],
        ["/admin/events/new", admin, null, null],
    ])("on %s", async (path, user, currentMembership, currentProfile) => {
        storeSession({ roles: user.roles });
        fakeApi({
            "GET /users/me": user,
            "GET /users/me/membership": currentMembership ?? [404, {}],
            "GET /users/me/profile": currentProfile ?? [404, {}],
            "GET /users/me/devices": [200, devices],
            "GET /admin/members": {
                members: [{ userId: 1, firstName: "Jane", lastName: "Doe", email: "j@x.edu", role: "USER", registeredAt: null, membership: membership() }],
                page: 0, totalPages: 1, totalMembers: 1,
            },
        });
        renderSite(path);
        await screen.findByRole("heading", { level: 1 });
        if (path === "/admin/members") await screen.findByRole("table");
        if (path === "/settings") await screen.findByText("Safari on iPhone");
        expect(await problems()).toEqual([]);
    });
});

describe("keyboard", () => {
    it("skips the header without losing the token in the address", async () => {
        renderSite("/reset-password#token=x");
        await userEvent.click(await screen.findByRole("link", { name: "Skip to main content" }));
        expect(screen.getByRole("main")).toHaveFocus();
        expect(screen.getByTestId("address")).toHaveTextContent("/reset-password#token=x");
    });

    it("moves between the join and sign-in tabs with the arrow keys", async () => {
        renderSite("/");
        act(() => screen.getByRole("tab", { name: "Join" }).focus());
        await userEvent.keyboard("{ArrowRight}");
        expect(screen.getByRole("tab", { name: "Sign in" })).toHaveFocus();
        expect(screen.getByRole("heading", { name: "Welcome back" })).toBeInTheDocument();
        await userEvent.keyboard("{ArrowRight}");
        expect(screen.getByRole("tab", { name: "Join" })).toHaveFocus();
    });

    it("continues at the new view when the button that opened it is gone", async () => {
        renderSite("/#signin");
        await userEvent.click(await screen.findByRole("button", { name: "Forgot your password?" }));
        expect(screen.getByRole("heading", { name: "Forgot your password?" })).toHaveFocus();
        await userEvent.click(screen.getByRole("button", { name: "Back to sign in" }));
        expect(screen.getByRole("heading", { name: "Welcome back" })).toHaveFocus();
    });

    it("goes to the field that has to be fixed", async () => {
        storeSession();
        fakeApi({ "GET /users/me": member, "GET /users/me/membership": active, "GET /users/me/profile": profile() });
        renderSite("/settings");
        await userEvent.click(await screen.findByRole("button", { name: "Change password" }));
        const field = screen.getByLabelText("Current password");
        expect(field).toHaveFocus();
        expect(field).toBeInvalid();
        expect(field).toHaveAccessibleDescription("Enter your current password.");
    });
});

describe("going to another page", () => {
    const links = (
        <>
            <RouteFocus/>
            <Link to="/other">Other page</Link><Link to="/#part">Part</Link><Link to="?page=2">Next</Link>
            <section id="part">Part of the page</section>
            <Outlet/>
        </>
    );
    const show = () => {
        const Site = createRoutesStub([{ path: "/", Component: () => links, children: [{ path: "other", Component: () => null }] }]);
        document.title = "The title";
        render(<Site/>);
    };

    it("reads out the title and starts at the top", async () => {
        show();
        expect(document.body).toHaveFocus();
        await userEvent.click(screen.getByRole("link", { name: "Other page" }));
        await waitFor(() => expect(screen.getByRole("status")).toHaveFocus());
        expect(screen.getByRole("status")).toHaveTextContent("The title");
    });

    it("moves to the section a link points to", async () => {
        show();
        await userEvent.click(screen.getByRole("link", { name: "Part" }));
        await waitFor(() => expect(screen.getByText("Part of the page")).toHaveFocus());
    });

    it("stays where it is when only the filters or the page number change", async () => {
        show();
        await userEvent.click(screen.getByRole("link", { name: "Next" }));
        expect(screen.getByRole("link", { name: "Next" })).toHaveFocus();
    });
});
