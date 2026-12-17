import { screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { fakeApi, renderSite } from "./helpers";

describe("contact section", () => {
    it("shows the program team's email address as a link", () => {
        fakeApi({});
        renderSite("/#contact");
        const link = screen.getByRole("link", { name: "ambassador@newhaven.edu" });
        expect(link).toHaveAttribute("href", "mailto:ambassador@newhaven.edu");
    });

    it("is linked from the header and the footer", () => {
        fakeApi({});
        renderSite("/");
        expect(within(screen.getByRole("navigation", { name: "Main" })).getByRole("link", { name: "Contact" }))
            .toHaveAttribute("href", "/#contact");
        expect(within(screen.getByRole("contentinfo")).getByRole("link", { name: "Contact us" }))
            .toHaveAttribute("href", "/#contact");
    });
});
