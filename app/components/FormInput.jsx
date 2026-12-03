export default function FormInput({
    label,
    name,
    type = "text",
    value,
    onChange,
    placeholder = "",
    autoComplete,
    required = false,
}) {
    return(
        <div className="flex flex-col gap-2">
            <label 
                htmlFor={name}
                className="text-sm font-semibold text-[#1C2333]"
            >
                {label}
            </label>

            <input 
            id={name}
            name={name}
            type={type}
            value={value}
            onChange={onChange}
            placeholder={placeholder}
            autoComplete={autoComplete}
            required={required}
            className="w-full rounded-lg border border-[#E3DDD3] bg-white px-4 py-3 text-[#1C2333] outline-none transition-colors duration-200 focus:border-[#2B3F66] focus:ring-2 focus:ring-[#2B3F66]/20" />
        </div>
    );
}