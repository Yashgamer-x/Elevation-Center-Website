import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import MembershipCard from "../app/components/dashboard/MembershipCard";
import { fakeApi, keys, membership, renderSite } from "./helpers";

const click = async (name, role = "button") => userEvent.click(await screen.findByRole(role, { name }));
const LINK = "/verify-account#token=abc-_1";

describe("the link in the verification email", () => {
    it("only asks at first, so a program that scans links confirms nothing", async () => {
        const calls = fakeApi({});
        renderSite(LINK);
        expect(await screen.findByText("Did you register?")).toBeInTheDocument();
        expect(calls).toEqual([]);
    });

    it("confirms the account and leads to signing in", async () => {
        const calls = fakeApi({ "POST /auth/verify-account": [204] });
        renderSite(LINK);
        await click("Yes, this was me");
        expect(await screen.findByText("Your account is confirmed")).toBeInTheDocument();
        expect(keys(calls)).toEqual(["POST /auth/verify-account"]);
        expect(calls[0].body).toEqual({ token: "abc-_1" });
        await click("Sign in", "link");
        expect(await screen.findByText("Welcome back")).toBeInTheDocument();
    });

    it("deletes the account when it was not them", async () => {
        const calls = fakeApi({ "POST /auth/reject-account": [204] });
        renderSite(LINK);
        await click("No, delete it");
        expect(await screen.findByText("The account was deleted")).toBeInTheDocument();
        expect(keys(calls)).toEqual(["POST /auth/reject-account"]);
        expect(calls[0].body).toEqual({ token: "abc-_1" });
    });

    it.each(["Yes, this was me", "No, delete it"])("explains a link that no longer works after %s", async (answer) => {
        const refused = [400, { message: "This verification link is invalid." }];
        fakeApi({ "POST /auth/verify-account": refused, "POST /auth/reject-account": refused });
        renderSite(LINK);
        await click(answer);
        expect(await screen.findByText("This link does not work")).toBeInTheDocument();
    });

    it("keeps the question when the server is unreachable", async () => {
        fakeApi({ "POST /auth/verify-account": "offline" });
        renderSite(LINK);
        await click("Yes, this was me");
        expect(await screen.findByRole("alert")).toHaveTextContent("Cannot reach the server");
        expect(screen.getByRole("button", { name: "Yes, this was me" })).toBeEnabled();
    });

    it("says so when the address has no token", async () => {
        const calls = fakeApi({});
        renderSite("/verify-account");
        expect(await screen.findByText("This link does not work")).toBeInTheDocument();
        expect(calls).toEqual([]);
    });
});

it.each([
    ["a free New Haven membership", { status: "ACTIVE" }, "Free"],
    ["the Free tier", { tier: "FREE", status: "ACTIVE" }, "Free"],
    ["unpaid dues", {}, "Not paid yet"],
    ["paid dues", { status: "ACTIVE", paidAt: "2026-12-01T12:00:00Z" }, /Paid /],
])("the dashboard shows the dues of %s", (_, changes, dues) => {
    render(<MembershipCard membership={membership(changes)}/>);
    expect(screen.getByText("Dues").parentElement).toHaveTextContent(dues);
});
