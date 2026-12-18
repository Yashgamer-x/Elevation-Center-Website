// The same email rule as the API, so a bad address is caught on the Details step instead of at the very end.
export const EMAIL_PATTERN = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

// Same rule as the API: upper, lower, a number, and one of _ @ $ ! % * ? & -
// (no other characters are allowed).
// Also used by the change-password form.
export const PASSWORD_PATTERN = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[_@$!%*?&-])[A-Za-z\d_@$!%*?&-]+$/;

const isBetween = (text, min, max) => text.length >= min && text.length <= max;

function emailError(email, isStudent) {
    if (!EMAIL_PATTERN.test(email)) return "Enter a valid email address.";
    if (email.length > 100) return "Email must be 100 characters or fewer.";
    if (isStudent && !email.toLowerCase().endsWith(".edu")) return "Use your school email address, ending in .edu.";
    return "";
}

function organizationError(organization, isStudent) {
    if (!organization) return isStudent ? "Enter your school." : "Enter your employer or organization.";
    if (organization.length > 150) return "Use 150 characters or fewer.";
    return "";
}

// Also used by the reset-password page.
export function passwordError(password) {
    if (!isBetween(password, 8, 72)) return "Password must be 8 to 72 characters.";
    if (!PASSWORD_PATTERN.test(password)) {
        return "Password needs an uppercase letter, a lowercase letter, a number, and one of _ @ $ ! % * ? & - (no other characters).";
    }
    return "";
}

// Checks the Details step. Returns { fieldName: message } with only the fields that need fixing, in page order.
export function validateDetails(formData) {
    const isStudent = formData.tier === "Student";
    const errors = {
        firstName: isBetween(formData.firstName.trim(), 2, 50) ? "" : "Enter your first name (2 to 50 characters).",
        lastName: isBetween(formData.lastName.trim(), 2, 50) ? "" : "Enter your last name (2 to 50 characters).",
        email: emailError(formData.email.trim(), isStudent),
        memberType: isStudent || formData.memberType ? "" : "Select the option that fits you best.",
        organization: organizationError(formData.organization.trim(), isStudent),
        password: passwordError(formData.password),
    };
    return Object.fromEntries(Object.entries(errors).filter(([, message]) => message));
}

// Checks the Options step. Returns a message, or "" when it is fine.
export function validateConsent(formData) {
    return formData.consent ? "" : "Please agree to be contacted and introduced to continue.";
}
