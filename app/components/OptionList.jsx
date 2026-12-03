// A titled box that holds a group of CheckboxOption rows.
export default function OptionList({ title, children }) {
    return(
        <div className="mt-6">
            <h3 className="text-sm font-semibold text-[#14213D]">{title}</h3>
            <div className="mt-2 divide-y divide-[#E3DDD3] rounded-lg border border-[#E3DDD3] px-4">
                {children}
            </div>
        </div>
    );
}
