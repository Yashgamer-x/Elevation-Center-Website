// Events happen in Connecticut, so every event time is entered and shown in Connecticut time, whatever the
// visitor's own time zone is. The API sends and takes exact moments, such as "2027-03-18T22:00:00Z".
const TIME_ZONE = "America/New_York";
const DAY = 24 * 60 * 60 * 1000;

const wallClock = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, hourCycle: "h23",
    year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit",
});
const display = new Intl.DateTimeFormat("en-US", {
    timeZone: TIME_ZONE, weekday: "short", month: "short", day: "numeric", year: "numeric",
    hour: "numeric", minute: "2-digit",
});

// A moment as Connecticut clocks show it, in the form a datetime-local input uses: "2027-03-18T18:00".
export function toConnecticutInput(moment) {
    const parts = Object.fromEntries(wallClock.formatToParts(new Date(moment)).map(({ type, value }) => [type, value]));
    return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

// The other way: "2027-03-18T18:00" on Connecticut clocks as an exact moment for the API. Returns null when that is
// not a real time, which includes the hour skipped when the clocks go forward in March. An hour that happens twice
// in November means the first one.
export function fromConnecticutInput(value) {
    if (!/^2\d{3}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return null;
    const asUtc = Date.parse(`${value}:00Z`);
    if (Number.isNaN(asUtc)) return null;

    // How far Connecticut is from UTC the day before and the day after: these differ only when the clocks change.
    const moments = [asUtc - DAY, asUtc + DAY]
        .map((near) => asUtc - (Date.parse(`${toConnecticutInput(near)}:00Z`) - near))
        .filter((moment) => toConnecticutInput(moment) === value);
    return moments.length ? new Date(Math.min(...moments)).toISOString() : null;
}

// "Thu, Mar 18, 2027, 6:00 PM"
export const formatEventTime = (moment) => display.format(new Date(moment));

const timeOnly = new Intl.DateTimeFormat("en-US", { timeZone: TIME_ZONE, hour: "numeric", minute: "2-digit" });

// "5:48 PM"
export const formatTimeOfDay = (moment) => timeOnly.format(new Date(moment));

// 9 AM, this many days before an event. Takes and returns the datetime-local form.
export function morningDaysBefore(value, days) {
    const date = new Date(Date.parse(`${value.slice(0, 10)}T00:00:00Z`) - days * DAY);
    return `${date.toISOString().slice(0, 10)}T09:00`;
}
