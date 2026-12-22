import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { hasSession } from "../app/auth/session";
import { loader as signInRedirect } from "../app/routes/signin";
import { fakeApi, keys, makeToken, member, membership, profile, renderSite, storeSession } from "./helpers";

const TOKENS = { accessToken: makeToken(), refreshToken: "refresh-1", tokenType: "Bearer" };
const JOIN_API = {
    "POST /auth/register": [201, {}], "POST /auth/resend-verification": [202, null],
    "POST /auth/login": TOKENS, "GET /users/me": member,
};

const click = (name, role = "button") => userEvent.click(screen.getByRole(role, { name }));
const next = () => click("Continue");
const account = () => within(document.getElementById("signin"));
const address = () => screen.getByTestId("address").textContent;

async function fillDetails({ email, organization, memberType }) {
    await userEvent.type(screen.getByLabelText("First name"), " Jane ");
    await userEvent.type(screen.getByLabelText("Last name"), "Doe");
    await userEvent.type(screen.getByLabelText(/email/i, { selector: "#email" }), email);
    if (memberType) await userEvent.selectOptions(screen.getByLabelText("I am a"), memberType);
    await userEvent.type(screen.getByLabelText("Employer, school or organization"), organization);
    await userEvent.type(screen.getByLabelText("Password"), "Example@123");
}

async function goToOptions(details) {
    renderSite("/");
    await fillDetails(details);
    await next();
    await userEvent.click(screen.getByLabelText(/agree to be contacted/));
}

const EDUCATOR = { email: "jane@acme.com", organization: "Acme", memberType: "Educator" };

describe("joining", () => {
    it("is the same form for everyone, and asks them to check their email", async () => {
        const calls = fakeApi(JOIN_API);
        await goToOptions(EDUCATOR);
        await userEvent.click(screen.getByLabelText("Mentor students"));
        // The box is the permission to show these details, so it has to name them.
        await userEvent.click(screen.getByLabelText(/List me.*name, occupation .* and employer, school or organization/));
        await next();
        expect(screen.getByText("Yes, show my name, occupation and organization")).toBeInTheDocument();
        expect(screen.getByText("Nothing to pay now.")).toBeInTheDocument();
        await click("Create my account");

        expect(await screen.findByText("Check your email")).toBeInTheDocument();
        expect(screen.getByText(/We sent a link to jane@acme.com/)).toBeInTheDocument();
        expect(keys(calls)).toEqual(["POST /auth/register"]);
        // No tier: the membership is chosen on the dashboard.
        expect(calls[0].body).toEqual({
            firstName: "Jane", lastName: "Doe", email: "jane@acme.com", password: "Example@123",
            profile: {
                memberType: "EDUCATOR", organization: "Acme", contactConsent: true, listingConsent: true,
                listingDetailsConsent: true, options: ["MENTOR_STUDENTS"],
            },
        });
        // The account is off until the link is used, so nobody is signed in yet.
        expect(hasSession()).toBe(false);
        expect(screen.queryByRole("link", { name: "Dashboard" })).not.toBeInTheDocument();
    });

    it("sends a new link from the check-your-email panel", async () => {
        const calls = fakeApi(JOIN_API);
        await goToOptions(EDUCATOR);
        await next();
        await click("Create my account");
        await userEvent.click(await screen.findByRole("button", { name: "Send a new link" }));
        expect(await screen.findByText(/A new link is on its way/)).toBeInTheDocument();
        expect(calls[1]).toMatchObject({ key: "POST /auth/resend-verification", body: { email: "jane@acme.com" } });
    });

    it("stops at each step until it is complete, and sends nothing", async () => {
        const calls = fakeApi(JOIN_API);
        renderSite("/");
        await next();
        expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
        expect(screen.getByLabelText("First name")).toHaveFocus();
        expect(screen.getByLabelText("First name")).toBeInvalid();

        await fillDetails(EDUCATOR);
        await next();
        await next();
        expect(screen.getByRole("alert")).toHaveTextContent("agree to be contacted");
        expect(calls).toEqual([]);
    });

    it("keeps the answers when going back", async () => {
        fakeApi(JOIN_API);
        await goToOptions(EDUCATOR);
        await userEvent.click(screen.getByLabelText("Mentor students"));
        await click("Back");
        expect(screen.getByLabelText("First name")).toHaveValue(" Jane ");
        await next();
        expect(screen.getByLabelText("Mentor students")).toBeChecked();
    });

    it("drops mentee options when they no longer want a mentor", async () => {
        const calls = fakeApi(JOIN_API);
        await goToOptions(EDUCATOR);
        const wantsMentor = screen.getByLabelText("I would also like a mentor");
        await userEvent.click(wantsMentor);
        await userEvent.click(screen.getByLabelText("A mentor in manufacturing"));
        await userEvent.click(wantsMentor);
        await next();
        await click("Create my account");
        await waitFor(() => expect(calls).toHaveLength(1));
        expect(calls[0].body.profile.options).toEqual([]);
    });

    it("shows a duplicate email and lets them try again", async () => {
        const calls = fakeApi({ ...JOIN_API, "POST /auth/register": [409, { message: "Email already exists" }] });
        await goToOptions(EDUCATOR);
        await next();
        await click("Create my account");
        expect(await screen.findByRole("alert")).toHaveTextContent("Email already exists");
        expect(screen.getByRole("button", { name: "Create my account" })).toBeEnabled();
        expect(keys(calls)).toEqual(["POST /auth/register"]);
    });

    it("the membership section leads to the form", async () => {
        fakeApi({});
        renderSite("/");
        await click("Create your account", "link");
        expect(address()).toBe("/#join");
        expect(screen.getByText("Your details")).toBeInTheDocument();
    });
});

describe("signing in", () => {
    async function signInWith(path = "/#signin") {
        renderSite(path);
        if (path === "/") await click("Open the toolkit", "link");
        await userEvent.type(screen.getByLabelText("Email address", { selector: "#email" }), "jane@school.edu");
        await userEvent.type(screen.getByLabelText("Password"), "Example@123");
        await userEvent.click(account().getByRole("button", { name: "Sign in" }));
    }

    it("opens the dashboard", async () => {
        fakeApi(JOIN_API);
        await signInWith();
        expect(await screen.findByText("Welcome, Jane")).toBeInTheDocument();
        expect(address()).toBe("/dashboard");
    });

    it("goes on to the toolkit when that link was used", async () => {
        fakeApi({ ...JOIN_API, "GET /users/me/membership": membership(), "GET /users/me/profile": profile() });
        await signInWith("/");
        expect(await screen.findByText(/once your membership dues are confirmed/)).toBeInTheDocument();
        expect(address()).toBe("/toolkit");
    });

    it("shows a wrong password and stays on the form", async () => {
        fakeApi({ "POST /auth/login": [401, { message: "Invalid email or password" }] });
        await signInWith();
        expect(await screen.findByRole("alert")).toHaveTextContent("Invalid email or password");
        expect(hasSession()).toBe(false);
    });

    it("offers a new link when the account is not confirmed yet", async () => {
        const calls = fakeApi({
            ...JOIN_API,
            "POST /auth/login": [403, { error: "Account Not Verified", message: "Please confirm your email address first." }],
        });
        await signInWith();
        expect(await screen.findByRole("alert")).toHaveTextContent("Please confirm your email address first.");
        await click("Send a new link");
        expect(await screen.findByText(/A new link is on its way/)).toBeInTheDocument();
        expect(calls[1].body).toEqual({ email: "jane@school.edu" });
    });

    it("offers no new link for an account that is disabled for another reason", async () => {
        fakeApi({ "POST /auth/login": [403, { error: "Forbidden", message: "Account is disabled" }] });
        await signInWith();
        expect(await screen.findByRole("alert")).toHaveTextContent("Account is disabled");
        expect(screen.queryByRole("button", { name: "Send a new link" })).not.toBeInTheDocument();
    });

    it("switches between joining and signing in", async () => {
        fakeApi({});
        renderSite("/#signin");
        expect(screen.getByRole("tab", { name: "Sign in" })).toHaveAttribute("aria-selected", "true");
        await click("Become an Ambassador", "button");
        expect(screen.getByRole("tab", { name: "Join" })).toHaveAttribute("aria-selected", "true");
        await userEvent.click(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Sign in" }));
        expect(screen.getByText("Welcome back")).toBeInTheDocument();
    });

    it("the old /signin address redirects to the form", () => {
        const response = signInRedirect();
        expect(response.status).toBe(302);
        expect(response.headers.get("Location")).toBe("/#signin");
    });
});

it("a signed-in visitor sees their dashboard link and can sign out", async () => {
    storeSession();
    fakeApi({ "POST /auth/logout": [204] });
    renderSite("/");
    expect(await screen.findByRole("link", { name: "Dashboard" })).toBeInTheDocument();
    await click("Sign out");
    expect(await screen.findByRole("link", { name: "Join" })).toBeInTheDocument();
    expect(hasSession()).toBe(false);
});

it("the newsletter form refuses an invalid address", async () => {
    fakeApi({});
    renderSite("/");
    await userEvent.type(screen.getByPlaceholderText("Your email address"), "jane");
    await click("Subscribe");
    expect(screen.getByText("Enter a valid email address to subscribe.")).toBeInTheDocument();
});
