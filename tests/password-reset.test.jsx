import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { hasSession } from "../app/auth/session";
import { fakeApi, keys, renderSite, storeSession } from "./helpers";

const click = (name, role = "button") => userEvent.click(screen.getByRole(role, { name }));
const address = () => screen.getByTestId("address").textContent;

describe("asking for a reset link", () => {
    async function openForm(email = "") {
        renderSite("/#signin");
        if (email) await userEvent.type(screen.getByLabelText("Email address", { selector: "#email" }), email);
        await click("Forgot your password?");
    }

    it("keeps the typed email and does not say whether the account exists", async () => {
        const calls = fakeApi({ "POST /auth/forgot-password": [202, null] });
        await openForm("jane@school.edu ");
        await click("Send reset link");
        expect(await screen.findByText("Check your email")).toBeInTheDocument();
        expect(screen.getByText(/^If jane@school.edu has an account/)).toBeInTheDocument();
        expect(calls[0].body).toEqual({ email: "jane@school.edu" });
        await click("Back to sign in");
        expect(screen.getByText("Welcome back")).toBeInTheDocument();
    });

    it("refuses an invalid email without asking the server", async () => {
        const calls = fakeApi({});
        await openForm();
        await userEvent.type(screen.getByLabelText("Email address", { selector: "#email" }), "jane");
        await click("Send reset link");
        expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
        expect(calls).toEqual([]);
    });

    it("says when the server is unreachable", async () => {
        fakeApi({ "POST /auth/forgot-password": "offline" });
        await openForm("jane@school.edu");
        await click("Send reset link");
        expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
        expect(screen.getByRole("button", { name: "Send reset link" })).toBeEnabled();
    });
});

describe("the reset page", () => {
    async function submit(password, confirm = password) {
        await userEvent.type(await screen.findByLabelText("New password"), password);
        await userEvent.type(screen.getByLabelText("Confirm new password"), confirm);
        await click("Save new password");
    }

    it("sets the password, forgets the old session and leads to signing in", async () => {
        storeSession();
        const calls = fakeApi({ "POST /auth/reset-password": [204] });
        renderSite("/reset-password#token=abc-_1");
        await submit("Changed@123");
        expect(await screen.findByText("Your password was changed")).toBeInTheDocument();
        expect(calls).toHaveLength(1);
        expect(calls[0].body).toEqual({ token: "abc-_1", newPassword: "Changed@123" });
        expect(calls[0].authorization).toBeUndefined();
        expect(hasSession()).toBe(false);
        await click("Sign in", "link");
        expect(await screen.findByText("Welcome back")).toBeInTheDocument();
    });

    it.each([
        ["a weak password", "password", "password", "password", /uppercase/],
        ["passwords that differ", "Changed@123", "Changed@124", "confirmPassword", /do not match/],
    ])("refuses %s without asking the server", async (_, password, confirm, field, message) => {
        const calls = fakeApi({});
        renderSite("/reset-password#token=abc");
        await submit(password, confirm);
        expect(screen.getByText(message, { selector: ".msg" })).toBeInTheDocument();
        expect(document.getElementById(field)).toHaveFocus();
        expect(calls).toEqual([]);
    });

    it("offers a new link when the server refuses this one, and opens that form", async () => {
        storeSession();
        fakeApi({ "POST /auth/reset-password": [400, { message: "This reset link is invalid." }] });
        renderSite("/reset-password#token=used");
        await submit("Changed@123");
        expect(await screen.findByText("This link does not work")).toBeInTheDocument();
        expect(hasSession()).toBe(true);
        localStorage.clear();
        await click("Get a new link", "link");
        expect(await screen.findByText("Forgot your password?", { selector: "h3" })).toBeInTheDocument();
        expect(address()).toBe("/#signin");
    });

    it.each(["/reset-password", "/reset-password#token=", "/reset-password#top"])(
        "%s has no token, so it offers a new link", async (path) => {
            const calls = fakeApi({});
            renderSite(path);
            expect(await screen.findByText("This link does not work")).toBeInTheDocument();
            expect(keys(calls)).toEqual([]);
        });

    it("keeps the form when the server has a problem", async () => {
        fakeApi({ "POST /auth/reset-password": [500, { message: "Please try again later." }] });
        renderSite("/reset-password#token=abc");
        await submit("Changed@123");
        expect(await screen.findByRole("alert")).toHaveTextContent("Please try again later.");
        expect(screen.getByRole("button", { name: "Save new password" })).toBeEnabled();
    });
});
