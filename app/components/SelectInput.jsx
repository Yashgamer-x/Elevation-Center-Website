import FieldNotes, { notesFor } from "./FieldNotes";

export default function SelectInput({
    label,
    name,
    value,
    onChange,
    options,
    placeholder = "Select one",
    error,
    ...selectProps
}) {
    return(
        <div className="flex flex-col gap-2">
            <label
                htmlFor={name}
                className="text-sm font-semibold text-[#1C2333]"
            >
                {label}
            </label>

            <select
                id={name}
                name={name}
                value={value}
                onChange={onChange}
                aria-invalid={error ? true : undefined}
                aria-describedby={notesFor(name, null, error)}
                {...selectProps}
                className="w-full rounded-lg border border-[#7D7668] aria-invalid:border-[#b3261e] bg-white px-4 py-3 text-[#1C2333] outline-none transition-colors duration-200 focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20"
            >
                <option value="">{placeholder}</option>
                {options.map((option) => (
                    <option key={option} value={option}>{option}</option>
                ))}
            </select>
            <FieldNotes name={name} error={error}/>
        </div>
    );
}
