import FieldNotes, { notesFor } from "./FieldNotes";

// Extra props, such as min and max, go to the input. multiline makes it a text area.
export default function FormInput({
    label,
    name,
    type = "text",
    value,
    onChange,
    placeholder = "",
    autoComplete,
    required = false,
    hint,
    error,
    multiline = false,
    ...inputProps
}) {
    const Input = multiline ? "textarea" : "input";

    return(
        <div className="flex flex-col gap-2">
            <label 
                htmlFor={name}
                className="text-sm font-semibold text-[#1C2333]"
            >
                {label}
            </label>

            <Input
            id={name}
            name={name}
            type={multiline ? undefined : type}
            rows={multiline ? 5 : undefined}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            autoComplete={autoComplete}
            required={required}
            aria-invalid={error ? true : undefined}
            aria-describedby={notesFor(name, hint, error)}
            {...inputProps}
            className="w-full rounded-lg border border-[#7D7668] aria-invalid:border-[#b3261e] bg-white px-4 py-3 text-[#1C2333] placeholder:text-[#5A6072] outline-none transition-colors duration-200 focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20" />
            <FieldNotes name={name} hint={hint} error={error}/>
        </div>
    );
}