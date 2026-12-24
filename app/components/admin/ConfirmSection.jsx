import { useState } from "react";
import useReturnFocus from "../../utils/useReturnFocus";

const buttonClass = "cursor-pointer rounded-lg border px-5 py-2.5 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50";

// A box for something that cannot be undone. Its button asks once more, with confirmLabel, before running onConfirm.
export default function ConfirmSection({ title, children, label, confirmLabel, busyLabel, onConfirm }) {
    const [confirming, setConfirming] = useState(false);
    const openRef = useReturnFocus(confirming);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");

    async function handleConfirm() {
        setBusy(true);
        setError("");
        try {
            await onConfirm();
        } catch (apiError) {
            setError(apiError.message);
            setBusy(false);
        }
    }

    return(
        <section className="mt-6 max-w-2xl rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#b3261e] bg-white px-5 py-4.5">
            <h2 className="mb-1.5 text-[15px] font-semibold text-[#14213D]">{title}</h2>
            <p className="mb-4 text-sm text-[#5A6072]">
                {children}
            </p>
            {error && <p role="alert" className="mb-4 text-sm text-[#b3261e]">{error}</p>}

            {confirming ? (
                <div className="flex flex-wrap gap-3">
                    <button
                        type="button"
                        autoFocus
                        onClick={() => setConfirming(false)}
                        disabled={busy}
                        className={`${buttonClass} border-[#14213D] bg-white text-[#14213D]`}
                    >
                        Keep event
                    </button>
                    <button
                        type="button"
                        onClick={handleConfirm}
                        disabled={busy}
                        className={`${buttonClass} border-[#b3261e] bg-[#b3261e] text-white hover:bg-[#8f1f19]`}
                    >
                        {busy ? busyLabel : confirmLabel}
                    </button>
                </div>
            ) : (
                <button
                    type="button"
                    ref={openRef}
                    onClick={() => setConfirming(true)}
                    className={`${buttonClass} border-[#b3261e] text-[#b3261e] hover:bg-[#b3261e]/5`}
                >
                    {label}
                </button>
            )}
        </section>
    );
}
