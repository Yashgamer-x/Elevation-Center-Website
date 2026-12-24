import { useState } from "react";

// Small pieces shared by the toolkit sections.

// Copies text to the clipboard and says so for a moment. what names the text for screen readers, since many buttons say "Copy". Falls back to selecting nothing if the browser refuses.
export function CopyButton({ text, label = "Copy", what }) {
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

    const answer = { copied: "Copied", failed: "Select and copy" }[state];

    return(
        <button
            type="button"
            onClick={copy}
            className="shrink-0 cursor-pointer rounded-md border border-[#E3DDD3] bg-white px-3 py-1.5 text-xs font-semibold text-[#14213D] hover:border-[#14213D]"
        >
            {answer ?? label}
            {!answer && what && <span className="sr-only"> {what}</span>}
            <span role="status" className="sr-only">{state === "copied" && "to the clipboard"}</span>
        </button>
    );
}

// Something the toolkit PDF says is still to come, such as the partner list or the badge image.
export function Placeholder({ children }) {
    return(
        <span className="inline-block rounded border border-dashed border-[#C47A45] bg-[#FBEBDD] px-2 py-0.5 text-[13px] text-[#8A3F12]">
            {children}
        </span>
    );
}

// Shows the [brackets] a member should fill in, so they stand out in scripts and post templates.
export function FillIns({ text }) {
    return text.split(/(\[[^[\]]*\])/).map((part, index) =>
        part.startsWith("[") && part.endsWith("]") ? (
            <mark key={index} className="rounded bg-[#FBEBDD] px-0.5 text-[#8A3F12]">{part}</mark>
        ) : (
            <span key={index}>{part}</span>
        )
    );
}

export function SectionHeading({ number, title, intro }) {
    return(
        <header className="mb-5">
            <h2 className="text-2xl font-normal font-[Georgia] text-[#14213D] text-balance">
                {number && <span className="mr-2 text-[#A8541F]">{number}.</span>}
                {title}
            </h2>
            {intro && <p className="mt-1.5 max-w-2xl text-[#5A6072]">{intro}</p>}
        </header>
    );
}

export function SubHeading({ children }) {
    return <h3 className="mb-3 mt-7 text-[15px] font-semibold text-[#14213D]">{children}</h3>;
}

export function Card({ children, className = "" }) {
    return <div className={`rounded-lg border border-[#E3DDD3] bg-white px-5 py-4 ${className}`}>{children}</div>;
}

export function TipList({ tips }) {
    return(
        <ul className="flex flex-col gap-2">
            {tips.map((tip) => (
                <li key={tip} className="flex gap-2.5 text-sm text-[#1C2333]">
                    <span aria-hidden="true" className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[#B87333]"/>
                    <span>{tip}</span>
                </li>
            ))}
        </ul>
    );
}
