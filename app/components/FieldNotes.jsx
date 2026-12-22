// What a screen reader reads after the label: the hint, and the error when there is one.
export const notesFor = (name, hint, error) =>
    [hint && `${name}-hint`, error && `${name}-error`].filter(Boolean).join(" ") || undefined;

// The hint and the error under a form field.
export default function FieldNotes({ name, hint, error }) {
    return(
        <>
            {hint && <p id={`${name}-hint`} className="text-[12.5px] text-[#5A6072]">{hint}</p>}
            {error && <p id={`${name}-error`} className="text-sm text-[#b3261e]">{error}</p>}
        </>
    );
}
