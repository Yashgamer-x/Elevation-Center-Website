import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { hasSession } from "../app/auth/session";
import { deviceName, formatLastUsed } from "../app/utils/deviceDisplay";
import { admin, devices, fakeApi, keys, member, membership, profile, renderSite, storeSession } from "./helpers";

const API = {
    "GET /users/me": member, "GET /users/me/membership": membership(), "GET /users/me/profile": profile(),
    "GET /users/me/devices": [200, devices],
};
const ENDED = { "POST /auth/refresh-token": [401, {}] };

const section = () => screen.getByRole("heading", { name: "Your devices" }).closest("section");
const rows = () => within(section()).getAllByRole("listitem").map((row) => row.textContent);
const click = (name) => userEvent.click(within(section()).getByRole("button", { name }));

async function openSettings(routes = API) {
    const calls = fakeApi(routes);
    renderSite("/settings");
    await screen.findByRole("heading", { name: "Your devices" });
    return calls;
}

beforeEach(() => {
    storeSession();
});

describe("the list of devices", () => {
    it("marks this device, and offers to sign the others out", async () => {
        await openSettings();
        await screen.findByText("Chrome on Windows");
        expect(rows()).toEqual([
            "Chrome on WindowsIn use now, signed in on Dec 20, 2026This device",
            "Safari on iPhoneLast used on Dec 19, 2026, signed in on Dec 18, 2026Sign out",
            "Unknown deviceLast used on Dec 17, 2026, signed in on Dec 16, 2026Sign out",
        ]);
    });

    it("has nothing to sign out when this is the only device", async () => {
        await openSettings({ ...API, "GET /users/me/devices": [200, [devices[0]]] });
        await screen.findByText("Chrome on Windows");
        expect(within(section()).queryByRole("button")).not.toBeInTheDocument();
    });

    it("is there for admins too", async () => {
        storeSession({ roles: admin.roles });
        await openSettings({ "GET /users/me": admin, "GET /users/me/devices": [200, devices] });
        expect(await screen.findByText("Safari on iPhone")).toBeInTheDocument();
    });

    it("offers a retry when it cannot be loaded, and leaves the rest of the page alone", async () => {
        let answer = "offline";
        await openSettings({ ...API, "GET /users/me/devices": () => answer });
        expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
        expect(screen.getByLabelText("Current password")).toBeInTheDocument();
        answer = [200, devices];
        await click("Try again");
        expect(await screen.findByText("Safari on iPhone")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("loads again after a password change, which signs the others out", async () => {
        let answer = [200, devices];
        await openSettings({
            ...API,
            "GET /users/me/devices": () => answer,
            "PUT /users/me/password": () => {
                answer = [200, [{ ...devices[0], id: 15 }]];
                return { accessToken: "a", refreshToken: "b" };
            },
        });
        await screen.findByText("Safari on iPhone");
        await userEvent.type(screen.getByLabelText("Current password"), "Example@123");
        await userEvent.type(screen.getByLabelText("New password"), "Changed@123");
        await userEvent.type(screen.getByLabelText("Confirm new password"), "Changed@123");
        await userEvent.click(screen.getByRole("button", { name: "Change password" }));
        expect(await screen.findByText("Your password was changed.")).toBeInTheDocument();
        await waitFor(() => expect(rows()).toHaveLength(1));
    });
});

describe("signing devices out", () => {
    it("signs one out and takes it off the list", async () => {
        const calls = await openSettings({ ...API, "DELETE /users/me/devices/12": [204] });
        await screen.findByText("Safari on iPhone");
        await click("Sign out Safari on iPhone");
        expect(await within(section()).findByRole("status")).toHaveTextContent("Safari on iPhone was signed out.");
        expect(rows()).toHaveLength(2);
        expect(screen.queryByText("Safari on iPhone")).not.toBeInTheDocument();
        expect(keys(calls).filter((key) => key.startsWith("DELETE"))).toEqual(["DELETE /users/me/devices/12"]);
        expect(screen.getByRole("heading", { name: "Your devices" })).toHaveFocus();
    });

    it("signs all others out and keeps this one", async () => {
        const calls = await openSettings({ ...API, "DELETE /users/me/devices": [204] });
        await screen.findByText("Safari on iPhone");
        await click("Sign out all other devices");
        expect(await within(section()).findByRole("status")).toHaveTextContent("All other devices were signed out.");
        expect(rows()).toHaveLength(1);
        expect(within(section()).queryByRole("button")).not.toBeInTheDocument();
        expect(keys(calls)).toContain("DELETE /users/me/devices");
        expect(hasSession()).toBe(true);
    });

    it("is fine with a device that was signed out already", async () => {
        await openSettings({ ...API, "DELETE /users/me/devices/12": [404, { message: "Not signed in" }] });
        await screen.findByText("Safari on iPhone");
        await click("Sign out Safari on iPhone");
        expect(await within(section()).findByRole("status")).toHaveTextContent("was signed out");
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it.each([
        ["Sign out Safari on iPhone", "DELETE /users/me/devices/12"],
        ["Sign out all other devices", "DELETE /users/me/devices"],
    ])("keeps the list and says why when \"%s\" fails", async (button, call) => {
        await openSettings({ ...API, [call]: "offline" });
        await screen.findByText("Safari on iPhone");
        await click(button);
        expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
        expect(rows()).toHaveLength(3);
        expect(within(section()).getByRole("button", { name: button })).toBeEnabled();
    });

    it("goes to the sign-in form when this device was signed out from another one", async () => {
        await openSettings({ ...API, ...ENDED, "DELETE /users/me/devices/12": [401, {}] });
        await screen.findByText("Safari on iPhone");
        await click("Sign out Safari on iPhone");
        expect(await screen.findByText("Welcome back")).toBeInTheDocument();
        expect(hasSession()).toBe(false);
    });
});

describe("the words for a device", () => {
    const now = new Date(2026, 11, 25, 9, 30);

    it.each([
        [new Date(2026, 11, 25, 0, 5), "today at 12:05 AM"],
        [new Date(2026, 11, 24, 23, 45), "yesterday at 11:45 PM"],
        [new Date(2026, 11, 23, 23, 45), "on Dec 23, 2026"],
        [new Date(2025, 11, 25, 9, 0), "on Dec 25, 2025"],
    ])("%s is %s", (moment, text) => {
        expect(formatLastUsed(moment.toISOString(), now)).toBe(text);
    });

    it("counts the day before the first of the month as yesterday", () => {
        expect(formatLastUsed(new Date(2026, 11, 31, 20, 0), new Date(2027, 0, 1, 8, 0))).toBe("yesterday at 8:00 PM");
    });

    it("says so when the API does not know the browser", () => {
        expect(deviceName({ name: null })).toBe("Unknown device");
    });
});
