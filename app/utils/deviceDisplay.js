// Turns the fields of GET /api/v1/users/me/devices into text. Days and times are the visitor's own.
const dayFormat = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" });
const timeFormat = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit" });

export const deviceName = (device) => device.name ?? "Unknown device";

// "Dec 22, 2026"
export const formatDay = (moment) => dayFormat.format(new Date(moment));

// "today at 3:17 PM", "yesterday at 7:45 PM" or "on Dec 22, 2026"
export function formatLastUsed(moment, now = new Date()) {
    const yesterday = new Date(now);
    yesterday.setDate(now.getDate() - 1);

    const day = formatDay(moment);
    const time = timeFormat.format(new Date(moment));
    if (day === formatDay(now)) return `today at ${time}`;
    if (day === formatDay(yesterday)) return `yesterday at ${time}`;
    return `on ${day}`;
}
