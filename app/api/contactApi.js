import { request } from "./request";

// Emails a visitor's message to the program team: POST /api/v1/contact. It only succeeds once the mail server has
// accepted the email.
export function sendContactMessage({ name, email, message }) {
    return request("/api/v1/contact", {
        method: "POST",
        body: { name, email, message },
    });
}
