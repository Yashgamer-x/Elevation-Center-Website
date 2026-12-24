// Turns the fields of GET /api/v1/users/me into text for the pages.

const ROLE_NAMES = { ROLE_USER: "Member", ROLE_ADMIN: "Administrator" };

export const formatDate = (value) => (value ? new Date(value).toLocaleString() : "Unknown");

export const roleNames = (roles) => roles.map((role) => ROLE_NAMES[role] ?? role).join(", ");

// Takes a user from /users/me (roles) or from the admin endpoints (role).
export const isAdmin = (user) => Boolean(user?.roles?.includes("ROLE_ADMIN") || user?.role === "ADMIN");

// The admin screens, for the menus.
export const ADMIN_PAGES = [
    { to: "/admin/members", label: "Members" },
    { to: "/admin/contacts", label: "Contacts" },
    { to: "/admin/events", label: "Events" },
];

export const fullName = (user) => [user.firstName, user.lastName].filter(Boolean).join(" ");

// "ML" for Maria Lopez. Array.from keeps letters that JavaScript stores as two characters whole.
export const initials = (user) =>
    [user.firstName, user.lastName].map((name) => Array.from(name?.trim() ?? "")[0] ?? "").join("").toUpperCase();

export function accountStatus(user) {
    if (!user.enabled) return "Disabled";
    if (!user.accountNonLocked) return "Locked";
    return "Active";
}
