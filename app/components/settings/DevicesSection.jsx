import { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";
import { fetchDevices, signOutDevice, signOutOtherDevices } from "../../auth/devicesApi";
import { deviceName, formatDay, formatLastUsed } from "../../utils/deviceDisplay";

const linkClass = "cursor-pointer text-[13px] font-semibold text-[#2B3F66] hover:underline disabled:cursor-not-allowed disabled:opacity-50";

// Where the member is signed in, with a way to sign the other devices out, for example a lost phone.
export default function DevicesSection() {
    const navigate = useNavigate();
    const headingRef = useRef(null);
    const [devices, setDevices] = useState(null);
    const [error, setError] = useState("");
    const [message, setMessage] = useState("");
    const [signingOut, setSigningOut] = useState(null); // the id of a device, or "others"

    const hasOthers = devices?.some((device) => !device.current);

    function showError(apiError) {
        // 401: this device was signed out itself, or its session ran out.
        if (apiError.status === 401) navigate("/#signin", { replace: true });
        else setError(apiError.message);
    }

    async function loadDevices() {
        setError("");
        try {
            setDevices(await fetchDevices());
        } catch (apiError) {
            showError(apiError);
        }
    }

    useEffect(() => {
        loadDevices();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Runs the request, then takes the devices it signed out off the list.
    async function signOut(which, request, isSignedOut, doneMessage) {
        setError("");
        setMessage("");
        setSigningOut(which);
        try {
            await request();
            setDevices((current) => current.filter((device) => !isSignedOut(device)));
            setMessage(doneMessage);
            headingRef.current?.focus(); // the button that was used is gone
        } catch (apiError) {
            showError(apiError);
        } finally {
            setSigningOut(null);
        }
    }

    const signOutOne = (device) => signOut(
        device.id, () => signOutDevice(device.id), ({ id }) => id === device.id, `${deviceName(device)} was signed out.`
    );

    const signOutOthers = () => signOut(
        "others", signOutOtherDevices, (device) => !device.current, "All other devices were signed out."
    );

    return(
        <section className="rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-4.5">
            <h2 ref={headingRef} tabIndex={-1} className="mb-1.5 text-[15px] font-semibold text-[#14213D]">Your devices</h2>
            <p className="mb-2 max-w-xl text-sm text-[#5A6072]">
                Where you are signed in. If you do not recognize a device, change your password, which also signs out all the others.
            </p>

            {!devices && !error && <p className="py-2 text-sm text-[#5A6072]">Loading your devices...</p>}

            {devices && (
                <ul className="divide-y divide-[#E3DDD3] text-sm">
                    {devices.map((device) => (
                        <li key={device.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3">
                            <div className="min-w-0">
                                <p className="font-medium text-[#1C2333]">{deviceName(device)}</p>
                                <p className="mt-0.5 text-[13px] text-[#5A6072]">
                                    {device.current ? "In use now" : `Last used ${formatLastUsed(device.lastUsedAt)}`}
                                    {`, signed in on ${formatDay(device.signedInAt)}`}
                                </p>
                            </div>
                            {device.current ? (
                                <span className="text-[13px] font-semibold text-[#17703f]">This device</span>
                            ) : (
                                <button
                                    type="button"
                                    onClick={() => signOutOne(device)}
                                    disabled={signingOut !== null}
                                    aria-label={`Sign out ${deviceName(device)}`}
                                    className={linkClass}
                                >
                                    {signingOut === device.id ? "Signing out..." : "Sign out"}
                                </button>
                            )}
                        </li>
                    ))}
                </ul>
            )}

            {error && (
                <div className="mt-2 flex items-center gap-4 text-sm">
                    <p role="alert" className="text-[#b3261e]">{error}</p>
                    {!devices && <button type="button" onClick={loadDevices} className={linkClass}>Try again</button>}
                </div>
            )}
            {message && <p role="status" className="mt-2 text-sm text-[#17703f]">{message}</p>}

            {hasOthers && (
                <button
                    type="button"
                    onClick={signOutOthers}
                    disabled={signingOut !== null}
                    className="mt-3 cursor-pointer rounded-lg border border-[#14213D] bg-white px-5 py-2.5 text-sm font-semibold text-[#14213D] disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {signingOut === "others" ? "Signing out..." : "Sign out all other devices"}
                </button>
            )}
        </section>
    );
}
