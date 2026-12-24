import { toConnecticutInput } from "./eventTime";

// What the API calls each way of contacting someone. The form shows the text on the left.
export const CONTACT_METHODS = {
    "Email": "EMAIL",
    "Phone": "PHONE",
    "In person": "IN_PERSON",
    "Other": "OTHER",
};

export const methodLabel = (method) =>
    Object.keys(CONTACT_METHODS).find((label) => CONTACT_METHODS[label] === method) ?? method;

// Opens a new email in the admin's own email app. Only the @ stays as it is: an address may hold characters such as ? or &.
export const mailtoLink = (email) => `mailto:${encodeURIComponent(email).replace("%40", "@")}`;

// Today's date in Connecticut, as a date input and the API write it: "2026-12-23".
export const connecticutToday = () => toConnecticutInput(Date.now()).slice(0, 10);

const dayOnly = new Intl.DateTimeFormat("en-US", { timeZone: "UTC", month: "short", day: "numeric", year: "numeric" });

// "Dec 23, 2026". The API sends a day without a time, so it is read and shown in the same time zone.
export const formatContactDay = (day) => dayOnly.format(new Date(`${day}T00:00:00Z`));

// Returns { field: message } for what is wrong, with the same rules as the API.
export function validateContactRecord({ contactedOn, method, note }, today = connecticutToday()) {
    const errors = {};
    if (!contactedOn) errors.contactedOn = "Enter the date.";
    else if (contactedOn > today) errors.contactedOn = "The date must be today or earlier.";
    else if (contactedOn < "2000") errors.contactedOn = "Check the year.";
    if (!method) errors.method = "Choose how you contacted them.";
    if (note.length > 1000) errors.note = `Shorten the note to 1000 characters. It has ${note.length}.`;
    return errors;
}
