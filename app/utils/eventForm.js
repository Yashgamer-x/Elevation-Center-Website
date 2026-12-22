import { fromConnecticutInput, morningDaysBefore, toConnecticutInput } from "./eventTime";

export const EVENT_FORMATS = {
    "Plant experience": "PLANT_EXPERIENCE",
    "Gathering": "GATHERING",
    "Student event": "STUDENT_EVENT",
};

export const formatLabel = (format) =>
    Object.keys(EVENT_FORMATS).find((label) => EVENT_FORMATS[label] === format) ?? format;

// "18 of 25"
export const registeredCount = (event) => `${event.registered} of ${event.capacity}`;

export const EMPTY_EVENT = {
    title: "", format: "", description: "", host: "", location: "", startsAt: "", capacity: "",
    registrationOpensAt: "", plusRegistrationOpensAt: "",
};

// Why an event can no longer be changed, or "" when it still can.
export function closedReason(event, now = Date.now()) {
    if (event.cancelledAt) return "This event is cancelled, so it can no longer be changed.";
    if (Date.parse(event.startsAt) <= now) return "This event has already started, so it can no longer be changed.";
    return "";
}

// Registration opens about 6 weeks before an event. For plant experiences, Ambassador Plus members get a few days more.
const OPENS_DAYS_BEFORE = 42;
const PLUS_EXTRA_DAYS = 3;

// The registration dates to suggest for an event. Empty until it has a start in the future, and never in the past:
// a date that has passed becomes today, right now. Without a head start left to give, there is no early date.
export function suggestedDates({ format, startsAt }, now = Date.now()) {
    const today = toConnecticutInput(now);
    // The datetime-local form sorts by time, so plain text comparison works.
    if (!fromConnecticutInput(startsAt) || startsAt <= today) {
        return { registrationOpensAt: "", plusRegistrationOpensAt: "" };
    }

    const notPast = (value) => (value > today ? value : today);
    const registrationOpensAt = notPast(morningDaysBefore(startsAt, OPENS_DAYS_BEFORE));
    const early = notPast(morningDaysBefore(startsAt, OPENS_DAYS_BEFORE + PLUS_EXTRA_DAYS));
    return {
        registrationOpensAt,
        plusRegistrationOpensAt: format === "Plant experience" && early < registrationOpensAt ? early : "",
    };
}

const TEXT_LIMITS = { title: 150, description: 2000, host: 150, location: 250 };
const NOT_A_TIME = "Enter a real date and time.";

// Checks the form before anything is sent. Returns { field: message }, empty when all is fine.
// The API checks the same rules again.
export function validateEvent(form, now = Date.now()) {
    const errors = {};
    const missing = {
        title: "Enter a title.", format: "Choose a format.", description: "Enter a description.",
        host: "Enter who hosts it.", location: "Enter a location.", startsAt: "Enter when it starts.",
        capacity: "Enter how many members can register.", registrationOpensAt: "Enter when registration opens.",
    };
    for (const [field, message] of Object.entries(missing)) {
        if (!form[field].trim()) errors[field] = message;
    }
    for (const [field, max] of Object.entries(TEXT_LIMITS)) {
        if (form[field].trim().length > max) errors[field] = `Use at most ${max} characters.`;
    }

    if (!errors.capacity && !(/^\d+$/.test(form.capacity.trim()) && form.capacity >= 1 && form.capacity <= 10000)) {
        errors.capacity = "Enter a whole number from 1 to 10000.";
    }

    const starts = fromConnecticutInput(form.startsAt);
    const opens = fromConnecticutInput(form.registrationOpensAt);
    const plusOpens = fromConnecticutInput(form.plusRegistrationOpensAt);

    if (!errors.startsAt) {
        if (!starts) errors.startsAt = NOT_A_TIME;
        else if (Date.parse(starts) <= now) errors.startsAt = "The event must start in the future.";
    }
    if (!errors.registrationOpensAt) {
        if (!opens) errors.registrationOpensAt = NOT_A_TIME;
        else if (starts && opens >= starts) errors.registrationOpensAt = "Registration must open before the event starts.";
    }
    if (form.plusRegistrationOpensAt) {
        if (!plusOpens) errors.plusRegistrationOpensAt = NOT_A_TIME;
        else if (opens && plusOpens >= opens) {
            errors.plusRegistrationOpensAt = "This must be before registration opens to all members.";
        }
    }
    return errors;
}

// A saved event as the form shows it.
export const toEventForm = (event) => ({
    title: event.title,
    format: formatLabel(event.format),
    description: event.description,
    host: event.host,
    location: event.location,
    startsAt: toConnecticutInput(event.startsAt),
    capacity: String(event.capacity),
    registrationOpensAt: toConnecticutInput(event.registrationOpensAt),
    plusRegistrationOpensAt: event.plusRegistrationOpensAt ? toConnecticutInput(event.plusRegistrationOpensAt) : "",
});

// The checked form as the API takes it.
export const toEventRequest = (form) => ({
    title: form.title.trim(),
    format: EVENT_FORMATS[form.format],
    description: form.description.trim(),
    host: form.host.trim(),
    location: form.location.trim(),
    startsAt: fromConnecticutInput(form.startsAt),
    capacity: Number(form.capacity),
    plusRegistrationOpensAt: fromConnecticutInput(form.plusRegistrationOpensAt),
    registrationOpensAt: fromConnecticutInput(form.registrationOpensAt),
});
