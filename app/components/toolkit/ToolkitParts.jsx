import { useState } from "react";

// Small pieces shared by the toolkit sections.

// Copies text to the clipboard and says so for a moment. Falls back to selecting nothing if the browser refuses.
export function CopyButton({ text, label = "Copy" }) {
    const [state, setState] = useState("idle");

    async function copy() {
        try {
            await navigator.clipboard.writeText(text);
            setState("copied");
        } catch {
            setState("failed");
        }
        setTimeout(() => setState("idle"), 2000);
    }

    return(
        <button
            type="button"
            onClick={copy}
            className="shrink-0 cursor-pointer rounded-md border border-[#D9DFE9] bg-white px-3 py-1.5 text-xs font-semibold text-[#0B2545] hover:border-[#0B2545]"
        >
            {state === "copied" ? "Copied" : state === "failed" ? "Select and copy" : label}
        </button>
    );
}

// Something the toolkit PDF says is still to come, such as the partner list or the badge image.
export function Placeholder({ children }) {
    return(
        <span className="inline-block rounded border border-dashed border-[#c98a00] bg-[#fff4d6] px-2 py-0.5 text-[13px] text-[#7a4f00]">
            {children}
        </span>
    );
}

// Shows the [brackets] a member should fill in, so they stand out in scripts and post templates.
export function FillIns({ text }) {
    return text.split(/(\[[^[\]]*\])/).map((part, index) =>
        part.startsWith("[") && part.endsWith("]") ? (
            <mark key={index} className="rounded bg-[#fff4d6] px-0.5 text-[#7a4f00]">{part}</mark>
        ) : (
            <span key={index}>{part}</span>
        )
    );
}

export function SectionHeading({ number, title, intro }) {
    return(
        <header className="mb-5">
            <h2 className="text-2xl font-normal font-[Georgia] text-[#0B2545] text-balance">
                {number && <span className="mr-2 text-[#E8A200]">{number}.</span>}
                {title}
            </h2>
            {intro && <p className="mt-1.5 max-w-2xl text-[#5D6B82]">{intro}</p>}
        </header>
    );
}

export function SubHeading({ children }) {
    return <h3 className="mb-3 mt-7 text-[15px] font-semibold text-[#0B2545]">{children}</h3>;
}

export function Card({ children, className = "" }) {
    return <div className={`rounded-lg border border-[#D9DFE9] bg-white px-5 py-4 ${className}`}>{children}</div>;
}

export function TipList({ tips }) {
    return(
        <ul className="flex flex-col gap-2">
            {tips.map((tip) => (
                <li key={tip} className="flex gap-2.5 text-sm text-[#16233B]">
                    <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#E8A200]"/>
                    <span>{tip}</span>
                </li>
            ))}
        </ul>
    );
}
