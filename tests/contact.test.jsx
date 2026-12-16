import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { validateContact } from "../app/utils/validateContact";
import { fakeApi, renderSite } from "./helpers";

const click = (name) => userEvent.click(screen.getByRole("button", { name }));

async function fill({ name = " Jane Doe ", email = "jane@acme.com ", message = "Hello" } = {}) {
    await userEvent.type(screen.getByLabelText("Your name"), name);
    await userEvent.type(screen.getByLabelText("Your email"), email);
    await userEvent.type(screen.getByLabelText("Message"), message);
}

describe("contact form", () => {
    it("sends the message without needing an account, then starts empty again", async () => {
        const calls = fakeApi({ "POST /contact": [204] });
        renderSite("/#contact");
        await fill();
        await click("Send message");
        expect(await screen.findByText("Message sent")).toBeInTheDocument();
        expect(calls).toHaveLength(1);
        expect(calls[0].body).toEqual({ name: "Jane Doe", email: "jane@acme.com", message: "Hello" });
        expect(calls[0].authorization).toBeUndefined();

        await click("Send another message");
        expect(screen.getByLabelText("Message")).toHaveValue("");
    });

    it("points at what is missing and sends nothing", async () => {
        const calls = fakeApi({});
        renderSite("/");
        await click("Send message");
        expect(screen.getByLabelText("Your name")).toHaveFocus();
        expect(screen.getByText("Enter your name.")).toBeInTheDocument();
        expect(screen.getByText("Enter a message.")).toBeInTheDocument();
        expect(calls).toEqual([]);
    });

    it.each([
        ["the email was not sent", [503, { message: "Your message could not be sent." }], "Your message could not be sent."],
        ["the limit is reached", [429, { message: "Please try again in an hour." }], "Please try again in an hour."],
        ["the server is unreachable", "offline", "Cannot reach the server"],
    ])("keeps the message when %s", async (_, answer, text) => {
        fakeApi({ "POST /contact": answer });
        renderSite("/");
        await fill();
        await click("Send message");
        expect(await screen.findByRole("alert")).toHaveTextContent(text);
        expect(screen.getByLabelText("Message")).toHaveValue("Hello");
        await waitFor(() => expect(screen.getByRole("button", { name: "Send message" })).toBeEnabled());
    });

    it("has the same limits as the API", () => {
        const bad = (changes) => Object.keys(validateContact({
            contactName: "Jane", contactEmail: "jane@acme.com", contactMessage: "Hello", ...changes,
        }));
        expect(bad({ contactName: "a".repeat(100), contactMessage: "a".repeat(5000) })).toEqual([]);
        expect(bad({ contactName: "a".repeat(101) })).toEqual(["contactName"]);
        expect(bad({ contactMessage: "a".repeat(5001) })).toEqual(["contactMessage"]);
        expect(bad({ contactEmail: "jane@acme" })).toEqual(["contactEmail"]);
        expect(bad({ contactEmail: `${"a".repeat(95)}@a.com` })).toEqual(["contactEmail"]);
    });
});
