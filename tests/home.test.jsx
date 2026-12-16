import { screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { hasSession } from "../app/auth/session";
import { loader as signInRedirect } from "../app/routes/signin";
import { fakeApi, keys, makeToken, member, membership, profile, renderSite, storeSession } from "./helpers";

const TOKENS = { accessToken: makeToken(), refreshToken: "refresh-1", tokenType: "Bearer" };
const JOIN_API = {
    "POST /auth/register": [201, {}], "POST /auth/login": TOKENS,
    "POST /users/me/membership": [201, {}], "PUT /users/me/profile": {}, "GET /users/me": member,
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
    await userEvent.type(screen.getByLabelText(/^School$|Employer/), organization);
    await userEvent.type(screen.getByLabelText("Password"), "Example@123");
}

async function goToConfirm(tier, details) {
    renderSite("/");
    await userEvent.click(screen.getByRole("radio", { name: new RegExp(`^${tier}\\s*(Free|\\$)`) }));
    await next();
    await fillDetails(details);
    await next();
    await userEvent.click(screen.getByLabelText(/agree to be contacted/));
}

const STUDENT = { email: "jane@school.edu", organization: "UNH" };
const PLUS = { email: "jane@acme.com", organization: "Acme", memberType: "Educator" };

describe("joining", () => {
    it("takes a student from the tier to the welcome panel and the dashboard", async () => {
        const calls = fakeApi(JOIN_API);
        await goToConfirm("Student", STUDENT);
        expect(screen.queryByText("Mentors and speakers")).not.toBeInTheDocument();
        expect(screen.queryByLabelText(/List me/)).not.toBeInTheDocument();
        await userEvent.click(screen.getByLabelText("A mentor in manufacturing"));
        await next();
        await click("Complete registration");

        expect(await screen.findByText("Welcome to the network")).toBeInTheDocument();
        expect(keys(calls)).toEqual([
            "POST /auth/register", "POST /auth/login", "POST /users/me/membership", "PUT /users/me/profile",
        ]);
        expect(calls[0].body).toEqual({ firstName: "Jane", lastName: "Doe", email: "jane@school.edu", password: "Example@123" });
        expect(calls[2].body).toEqual({ tier: "STUDENT" });
        expect(calls[3].body).toMatchObject({ memberType: "STUDENT", options: ["FIND_A_MENTOR"], contactConsent: true });

        await userEvent.click(account().getByRole("link", { name: "Go to your dashboard" }));
        expect(await screen.findByText("Welcome, Jane")).toBeInTheDocument();
    });

    it("registers an Ambassador Plus with the listing and tells them how to pay", async () => {
        const calls = fakeApi(JOIN_API);
        await goToConfirm("Ambassador Plus", PLUS);
        await userEvent.click(screen.getByLabelText("Mentor students"));
        await userEvent.click(screen.getByLabelText(/List me/));
        await next();
        expect(screen.getByText("Ambassador Plus ($75 for 12 months)")).toBeInTheDocument();
        expect(screen.getByText("Yes, list me")).toBeInTheDocument();
        await click("Submit registration");

        expect(await screen.findByText(/instructions to pay your \$75 dues/)).toBeInTheDocument();
        expect(calls[2].body).toEqual({ tier: "AMBASSADOR_PLUS" });
        expect(calls[3].body).toMatchObject({ memberType: "EDUCATOR", listingConsent: true, options: ["MENTOR_STUDENTS"] });
    });

    it("stops at each step until it is complete, and sends nothing", async () => {
        const calls = fakeApi(JOIN_API);
        renderSite("/");
        await next();
        expect(screen.getByRole("alert")).toHaveTextContent("Choose a membership tier");

        await click(/^Ambassador\s*\$50/, "radio");
        await next();
        await next();
        expect(screen.getByText("Enter a valid email address.")).toBeInTheDocument();
        expect(screen.getByLabelText("First name")).toHaveFocus();
        expect(screen.getByLabelText("First name")).toBeInvalid();

        await fillDetails(PLUS);
        await next();
        await next();
        expect(screen.getByRole("alert")).toHaveTextContent("agree to be contacted");
        expect(calls).toEqual([]);
    });

    it("keeps the answers when going back, but starts the options over for another tier", async () => {
        fakeApi(JOIN_API);
        await goToConfirm("Ambassador", PLUS);
        await userEvent.click(screen.getByLabelText("Mentor students"));
        await click("Back");
        expect(screen.getByLabelText("First name")).toHaveValue(" Jane ");
        await next();
        expect(screen.getByLabelText("Mentor students")).toBeChecked();

        await click("Back");
        await click("Back");
        await click(/^Ambassador Plus\s*\$75/, "radio");
        await next();
        await next();
        expect(screen.getByLabelText("Mentor students")).not.toBeChecked();
    });

    it("drops mentee options when they no longer want a mentor", async () => {
        const calls = fakeApi(JOIN_API);
        await goToConfirm("Ambassador", PLUS);
        const wantsMentor = screen.getByLabelText("I would also like a mentor");
        await userEvent.click(wantsMentor);
        await userEvent.click(screen.getByLabelText("A mentor in manufacturing"));
        await userEvent.click(wantsMentor);
        await next();
        await click("Submit registration");
        await waitFor(() => expect(calls).toHaveLength(4));
        expect(calls[3].body.options).toEqual([]);
    });

    it("shows a duplicate email and lets them try again", async () => {
        const calls = fakeApi({ ...JOIN_API, "POST /auth/register": [409, { message: "Email already exists" }] });
        await goToConfirm("Student", STUDENT);
        await next();
        await click("Complete registration");
        expect(await screen.findByRole("alert")).toHaveTextContent("Email already exists");
        expect(screen.getByRole("button", { name: "Complete registration" })).toBeEnabled();
        expect(keys(calls)).toEqual(["POST /auth/register"]);
    });

    it("opens the dashboard to finish when the account was created but the membership was not saved", async () => {
        fakeApi({ ...JOIN_API, "POST /users/me/membership": [500, { message: "Database is down" }] });
        await goToConfirm("Student", STUDENT);
        await next();
        await click("Complete registration");
        expect(await screen.findByText(/could not be saved: Database is down/)).toBeInTheDocument();
        expect(screen.getByText("Finish your membership")).toBeInTheDocument();
    });

    it("a membership button opens the form with its tier chosen", async () => {
        fakeApi({});
        renderSite("/");
        await click("Join as Ambassador Plus", "link");
        expect(address()).toBe("/#join");
        expect(account().getByRole("radio", { name: /^Ambassador Plus/ })).toBeChecked();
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
