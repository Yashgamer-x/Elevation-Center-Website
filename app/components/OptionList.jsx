// A titled box that holds a group of CheckboxOption rows.
export default function OptionList({ title, children }) {
    return(
        <fieldset className="mt-6 min-w-0">
            <legend><h3 className="text-sm font-semibold text-[#14213D]">{title}</h3></legend>
            <div className="mt-2 divide-y divide-[#E3DDD3] rounded-lg border border-[#E3DDD3] px-4">
                {children}
            </div>
        </fieldset>
    );
}
