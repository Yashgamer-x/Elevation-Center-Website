import { MEMBER_TYPE_TO_API, OPTION_TO_API, TIER_TO_API } from "../data/joinOptions";

// Turns the membership and profile fields from the API back into the wording used on the join form.

const labelFor = (map, value) => Object.keys(map).find((label) => map[label] === value) ?? value;

const STATUS_LABELS = {
    PENDING_PAYMENT: "Waiting for payment",
    ACTIVE: "Active",
    LAPSED: "Lapsed",
};

export const tierLabel = (tier) => labelFor(TIER_TO_API, tier);

export const membershipStatusLabel = (status) => STATUS_LABELS[status] ?? status;

export const memberTypeLabel = (type) => (type ? labelFor(MEMBER_TYPE_TO_API, type) : "Not given");

export const optionLabels = (options) => options.map((option) => labelFor(OPTION_TO_API, option));

// For filter dropdowns: { value, label } with the API value and the wording above.
export const STATUS_OPTIONS = Object.entries(STATUS_LABELS).map(([value, label]) => ({ value, label }));
export const TIER_OPTIONS = Object.entries(TIER_TO_API).map(([label, value]) => ({ value, label }));
export const MEMBER_TYPE_OPTIONS = Object.entries(MEMBER_TYPE_TO_API).map(([label, value]) => ({ value, label }));

// Shorter than the form's wording, so they fit in a dropdown. The names are the API's MemberOption and MemberPermission.
export const INTEREST_OPTIONS = [
    { value: "MENTOR_STUDENTS", label: "Mentor students" },
    { value: "SPEAK_AT_SCHOOLS_OR_EVENTS", label: "Speak at schools or events" },
    { value: "NETWORKING", label: "Introductions (networking)" },
    { value: "WELCOME_CONVERSATION", label: "Welcome conversation" },
    { value: "FIND_A_MENTOR", label: "Would like a mentor" },
    { value: "LEARN_ABOUT_CAREERS", label: "Learn about careers" },
];
export const interestLabels = (options) =>
    INTEREST_OPTIONS.filter(({ value }) => options.includes(value)).map(({ label }) => label);

export const CONTACTED_OPTIONS = [
    { value: "NEVER", label: "Never" },
    { value: "NOT_IN_30_DAYS", label: "Not in 30 days" },
    { value: "NOT_IN_90_DAYS", label: "Not in 90 days" },
];

export const PERMISSION_OPTIONS = [
    { value: "CONTACT", label: "Contact and introductions" },
    { value: "LISTING", label: "Ambassador page listing" },
];

// An Ambassador or Ambassador Plus whose dues an admin can mark as paid.
export const isAwaitingPayment = (membership) =>
    membership?.status === "PENDING_PAYMENT";

// A payment an admin recorded and can undo.
export const isPaidAmbassador = (membership) =>
    membership?.status === "ACTIVE" && Boolean(membership.paidAt);
