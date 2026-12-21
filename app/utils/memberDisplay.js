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

// An Ambassador or Ambassador Plus whose dues an admin can mark as paid.
export const isAwaitingPayment = (membership) =>
    membership?.status === "PENDING_PAYMENT";

// A payment an admin recorded and can undo.
export const isPaidAmbassador = (membership) =>
    membership?.status === "ACTIVE" && Boolean(membership.paidAt);
