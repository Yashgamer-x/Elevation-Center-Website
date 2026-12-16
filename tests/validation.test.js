import { describe, expect, it } from "vitest";
import { validateConsent, validateDetails } from "../app/utils/validateJoinStep";
import validatePasswordChange from "../app/utils/validatePasswordChange";

const details = (changes) => ({
    tier: "Ambassador", firstName: "Jane", lastName: "Doe", email: "jane@acme.com",
    memberType: "Educator", organization: "Acme", password: "Example@123", ...changes,
});
const badFields = (changes) => Object.keys(validateDetails(details(changes)));

describe("validateDetails", () => {
    it("accepts complete details", () => expect(badFields()).toEqual([]));

    it("lists every empty field in page order", () => {
        expect(badFields({ firstName: "", lastName: "", email: "", memberType: "", organization: "", password: "" }))
            .toEqual(["firstName", "lastName", "email", "memberType", "organization", "password"]);
    });

    it.each([
        ["one letter", "J", true], ["two letters", "Jo", false], ["only spaces", "    ", true],
        ["50 characters", "a".repeat(50), false], ["51 characters", "a".repeat(51), true],
    ])("first name: %s", (_, firstName, bad) => expect(badFields({ firstName })).toEqual(bad ? ["firstName"] : []));

    it.each(["jane", "jane@acme", "jane@@acme.com", "ja ne@acme.com", `${"a".repeat(95)}@a.com`])(
        "refuses the email %s", (email) => expect(badFields({ email })).toEqual(["email"]));

    it("needs a .edu email only from students", () => {
        expect(badFields({ tier: "Student", memberType: "" })).toEqual(["email"]);
        expect(badFields({ tier: "Student", memberType: "", email: " Jane@School.EDU " })).toEqual([]);
    });

    it("limits the organization to 150 characters", () => {
        expect(badFields({ organization: "a".repeat(150) })).toEqual([]);
        expect(badFields({ organization: "a".repeat(151) })).toEqual(["organization"]);
    });

    it.each([
        ["too short", "Aa@4567", true], ["shortest", "Aa@45678", false], ["longest", `Aa@4${"a".repeat(68)}`, false],
        ["too long", `Aa@4${"a".repeat(69)}`, true], ["no uppercase", "example@123", true],
        ["no lowercase", "EXAMPLE@123", true], ["no number", "Example@abc", true], ["no symbol", "Example1234", true],
        ["a symbol the API refuses", "Example@123#", true], ["a space", "Example @123", true],
    ])("password: %s", (_, password, bad) => expect(badFields({ password })).toEqual(bad ? ["password"] : []));
});

it("validateConsent needs the contact agreement", () => {
    expect(validateConsent({ consent: true })).toBe("");
    expect(validateConsent({ consent: false })).toMatch(/agree/);
});

describe("validatePasswordChange", () => {
    const check = (changes) => validatePasswordChange({
        currentPassword: "Example@123", newPassword: "Changed@123", confirmPassword: "Changed@123", ...changes,
    });

    it("accepts a valid change", () => expect(check()).toBe(""));
    it.each([
        [{ currentPassword: "" }, /current password/],
        [{ newPassword: "  " }, /Enter a new password/],
        [{ newPassword: "Aa@1" }, /8 to 72/],
        [{ newPassword: "changed@123" }, /uppercase/],
        [{ confirmPassword: "Other@123" }, /do not match/],
        [{ newPassword: "Example@123", confirmPassword: "Example@123" }, /different/],
    ])("refuses %o", (changes, message) => expect(check(changes)).toMatch(message));
});
