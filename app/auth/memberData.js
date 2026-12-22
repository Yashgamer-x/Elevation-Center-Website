import * as authApi from "../api/authApi";
import { authRequest } from "./session";
import { MEMBER_TYPE_TO_API, OPTION_TO_API, TIER_TO_API } from "../data/joinOptions";

// The membership and member profile of the signed in user (GET /api/v1/users/me/membership and /profile).
// A 404 only means nothing has been saved yet, so these return null for it instead of throwing.
const nullWhenMissing = (error) => {
    if (error.status === 404) return null;
    throw error;
};

// { id, tier, status, startedAt, expiresAt, paidAt, createdAt, updatedAt }
export function fetchMembership() {
    return authRequest("/api/v1/users/me/membership").catch(nullWhenMissing);
}

// { id, memberType, organization, contactConsent, listingConsent, listingDetailsConsent, options, createdAt, updatedAt }
export function fetchProfile() {
    return authRequest("/api/v1/users/me/profile").catch(nullWhenMissing);
}

// Starts the membership: POST /api/v1/users/me/membership. The tier is the wording used on the form,
// for example "Ambassador Plus". Fails with a 409 if a membership is already in progress.
export function startMembership(tier) {
    return authRequest("/api/v1/users/me/membership", {
        method: "POST",
        body: { tier: TIER_TO_API[tier] },
    });
}

// What the API stores as the profile. formData is shaped like the join form: memberType, organization,
// consent, listing, options.
function toProfile(formData) {
    return {
        memberType: MEMBER_TYPE_TO_API[formData.memberType] ?? null,
        organization: formData.organization.trim(),
        contactConsent: formData.consent,
        listingConsent: formData.listing,
        // The form names every detail the Ambassador page shows (LISTING_HINT), so one checkbox agrees to them all.
        listingDetailsConsent: formData.listing,
        options: formData.options.map((option) => OPTION_TO_API[option]).filter(Boolean),
    };
}

// Saves the profile: PUT /api/v1/users/me/profile. It replaces any profile saved before.
export function saveProfile(formData) {
    return authRequest("/api/v1/users/me/profile", { method: "PUT", body: toProfile(formData) });
}

// Changes the member's options and, when given, the Ambassador page listing, and nothing else:
// PATCH /api/v1/users/me/profile. options is the complete list to keep, in the form's wording.
// listingDetailsConsent is whether the page also shows the occupation and organization, not only the name.
export function updatePreferences({ options, listingConsent, listingDetailsConsent }) {
    const body = { options: options.map((option) => OPTION_TO_API[option]).filter(Boolean) };
    if (listingConsent !== undefined) body.listingConsent = listingConsent;
    if (listingDetailsConsent !== undefined) body.listingDetailsConsent = listingDetailsConsent;

    return authRequest("/api/v1/users/me/profile", { method: "PATCH", body });
}

// Sends everything the join form collected in one call. The account cannot sign in until the link in the email
// it sends is used, so nothing can be saved separately afterwards.
export function signUp(formData) {
    return authApi.register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
        profile: toProfile(formData),
    });
}
