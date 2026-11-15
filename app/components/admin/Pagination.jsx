const buttonClass = "cursor-pointer rounded-md border border-[#D9DFE9] bg-white px-3.5 py-1.5 text-sm font-semibold text-[#0B2545] hover:border-[#0B2545] disabled:cursor-not-allowed disabled:opacity-40";

// page counts from 0, as the API does; it is shown to people counting from 1.
export default function Pagination({ page, totalPages, totalMembers, onPage }) {
    const lastPage = Math.max(totalPages, 1);

    return(
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#5D6B82]">
            <span className="tabular-nums">
                {totalMembers} {totalMembers === 1 ? "member" : "members"} · Page {page + 1} of {lastPage}
            </span>
            <div className="flex gap-2">
                <button type="button" onClick={() => onPage(page - 1)} disabled={page <= 0} className={buttonClass}>
                    Previous
                </button>
                <button type="button" onClick={() => onPage(page + 1)} disabled={page + 1 >= totalPages} className={buttonClass}>
                    Next
                </button>
            </div>
        </div>
    );
}
