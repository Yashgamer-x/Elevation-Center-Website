// A card of label and value rows. Give emptyText instead of rows when there is nothing to show yet.
export default function InfoCard({ title, children, emptyText }) {
    return(
        <section className="rounded-lg border border-t-[3px] border-[#E3DDD3] border-t-[#B87333] bg-white px-5 py-4.5">
            <h2 className="mb-3 text-[15px] font-semibold text-[#14213D]">{title}</h2>
            {emptyText ? (
                <p className="text-sm text-[#5A6072]">{emptyText}</p>
            ) : (
                <dl className="divide-y divide-[#E3DDD3]">{children}</dl>
            )}
        </section>
    );
}

export function InfoRow({ label, value }) {
    return(
        <div className="grid grid-cols-[130px_minmax(0,1fr)] gap-3 py-2.5 text-sm">
            <dt className="text-[#5A6072]">{label}</dt>
            <dd className="min-w-0 font-medium wrap-anywhere text-[#1C2333]">{value}</dd>
        </div>
    );
}
