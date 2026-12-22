import { request } from "./request";

// One page of the public Ambassador list, by last name: GET /api/v1/ambassadors. No sign-in needed.
// Returns { ambassadors: [{ firstName, lastName, memberType, organization }], page, size, totalAmbassadors, totalPages }.
// memberType and organization are null for members who agreed to show only their name.
export function fetchAmbassadors(page, size) {
    return request(`/api/v1/ambassadors?page=${page}&size=${size}`);
}
