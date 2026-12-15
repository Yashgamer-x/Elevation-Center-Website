import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { fetchMembership, fetchProfile } from "./memberData";
import { ensureSignedIn, fetchCurrentUser, getSessionTimes, isAdminSession } from "./session";

// Loads the signed in user for a page that needs one, with their membership and member profile
// (each is null until it has been saved). If the access token has expired, ensureSignedIn() gets a new
// one with the refresh token first. A 401 means the session is over, so the visitor goes to the sign-in form on the home page.
export default function useCurrentUser() {
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [membership, setMembership] = useState(null);
    const [profile, setProfile] = useState(null);
    const [session, setSession] = useState(null);
    const [error, setError] = useState("");

    async function load() {
        setError("");
        try {
            await ensureSignedIn();
            // Admins have no membership or profile, so asking for them would only get 404s.
            const admin = isAdminSession();
            const [currentUser, currentMembership, currentProfile] = await Promise.all([
                fetchCurrentUser(),
                admin ? null : fetchMembership(),
                admin ? null : fetchProfile(),
            ]);
            setUser(currentUser);
            setMembership(currentMembership);
            setProfile(currentProfile);
            setSession(getSessionTimes());
        } catch (apiError) {
            if (apiError.status === 401) {
                navigate("/#signin", { replace: true });
                return;
            }
            setError(apiError.message);
        }
    }

    useEffect(() => {
        load();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    return { user, membership, profile, session, error, reload: load };
}
