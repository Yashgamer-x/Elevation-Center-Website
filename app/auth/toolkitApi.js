import { authRequest } from "./session";

// GET /api/v1/toolkit: the whole Ambassador Toolkit, for admins and members with an ACTIVE membership.
// Anyone else gets a 403 whose message says why, which the page shows as it is.
export function fetchToolkit() {
    return authRequest("/api/v1/toolkit");
}
