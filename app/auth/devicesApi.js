import { authRequest } from "./session";

const DEVICES = "/api/v1/users/me/devices";

// Where the member is signed in, this device first: [{ id, name, signedInAt, lastUsedAt, current }].
// name is like "Chrome on Windows", or null when the API does not know it.
export const fetchDevices = () => authRequest(DEVICES);

// Signs one device out at once. A 404 means it already was, so there is nothing left to do.
export const signOutDevice = (id) =>
    authRequest(`${DEVICES}/${id}`, { method: "DELETE" }).catch((error) => {
        if (error.status !== 404) throw error;
    });

// Signs every device out at once, except this one.
export const signOutOtherDevices = () => authRequest(DEVICES, { method: "DELETE" });
