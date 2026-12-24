import { useState } from "react";
import { listContactEmails } from "../../auth/adminApi";

// Copies the address of everyone who matches the filters, on all pages, for an email written in the admin's own email app.
// Give it a key made of the filters, so its message goes away when they change.
export default function CopyEmails({ filters, total }) {
    const [copying, setCopying] = useState(false);
    const [copied, setCopied] = useState(0);
    const [toCopy, setToCopy] = useState(""); // shown when the browser does not let the page copy
    const [error, setError] = useState("");

    async function handleCopy() {
        setCopying(true);
        setCopied(0);
        setToCopy("");
        setError("");
        try {
            const { emails } = await listContactEmails(filters);
            const text = emails.join("; ");
            try {
                await navigator.clipboard.writeText(text);
                setCopied(emails.length);
            } catch {
                setToCopy(text);
            }
        } catch (apiError) {
            setError(apiError.message);
        } finally {
            setCopying(false);
        }
    }

    const bcc = "Paste them into Bcc, so members do not see each other's addresses.";

    return(
        <>
            <button
                type="button"
                onClick={handleCopy}
                disabled={copying || total === 0}
                className="cursor-pointer rounded-lg border border-[#E3DDD3] bg-white px-4 py-2 text-sm font-semibold text-[#14213D] hover:border-[#14213D] disabled:cursor-not-allowed disabled:opacity-50"
            >
                {copying ? "Copying..." : `Copy ${total} email ${total === 1 ? "address" : "addresses"}`}
            </button>
            {error && <p role="alert" className="basis-full text-sm text-[#b3261e]">{error}</p>}
            {copied > 0 && (
                <p role="status" className="basis-full text-sm text-[#17703f]">
                    Copied {copied} email {copied === 1 ? "address" : "addresses"}. {bcc}
                </p>
            )}
            {toCopy && (
                <label className="basis-full text-sm text-[#1C2333]">
                    Your browser did not allow copying. Select these addresses and copy them. {bcc}
                    <textarea
                        readOnly
                        rows={3}
                        value={toCopy}
                        onFocus={(event) => event.target.select()}
                        className="mt-2 block w-full rounded-lg border border-[#7D7668] bg-white px-3 py-2 text-sm"
                    />
                </label>
            )}
        </>
    );
}
