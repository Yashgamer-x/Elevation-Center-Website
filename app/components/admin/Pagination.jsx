const buttonClass = "cursor-pointer rounded-md border border-[#E3DDD3] bg-white px-3.5 py-1.5 text-sm font-semibold text-[#14213D] hover:border-[#14213D] disabled:cursor-not-allowed disabled:opacity-40";

// page counts from 0, as the API does; it is shown to people counting from 1.
export default function Pagination({ page, totalPages, total, noun, onPage }) {
    const lastPage = Math.max(totalPages, 1);

    return(
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-sm text-[#5A6072]">
            <span aria-live="polite" className="tabular-nums">
                {total} {total === 1 ? noun : `${noun}s`} · Page {page + 1} of {lastPage}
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
