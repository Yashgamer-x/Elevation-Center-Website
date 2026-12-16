import { EMAIL_PATTERN } from "./validateJoinStep";

// Checks the contact form with the same limits as the API. Returns { fieldName: message } with only the fields that
// need fixing, in page order.
export function validateContact({ contactName, contactEmail, contactMessage }) {
    const name = contactName.trim();
    const email = contactEmail.trim();
    const message = contactMessage.trim();
    const errors = {};

    if (!name) errors.contactName = "Enter your name.";
    else if (name.length > 100) errors.contactName = "Use 100 characters or fewer.";

    if (!EMAIL_PATTERN.test(email)) errors.contactEmail = "Enter a valid email address.";
    else if (email.length > 100) errors.contactEmail = "Email must be 100 characters or fewer.";

    if (!message) errors.contactMessage = "Enter a message.";
    else if (message.length > 5000) errors.contactMessage = "Use 5,000 characters or fewer.";

    return errors;
}
