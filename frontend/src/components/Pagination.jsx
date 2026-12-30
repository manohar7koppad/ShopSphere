import { ChevronLeft, ChevronRight } from "lucide-react";
import { Fragment } from "react";

function Pagination({ page, totalPages, onPageChange }) {

    const buttonStyle =
        "border border-slate-200 rounded-lg p-2 transition-all duration-200 cursor-pointer disabled:opacity-40 disabled:pointer-events-none";

    if (totalPages <= 1) return null;
    const visiblePages = [...new Set([0, page - 1, page, page + 1, totalPages - 1])]
    .filter(number => number >= 0 && number < totalPages)
    .sort((a, b) => a - b);

    return (
        <nav aria-label="Product pagination"
            className="flex items-center justify-center gap-2 flex-wrap mt-8">

            <button
                aria-label="Previous page"
                disabled={page === 0}
                onClick={() => onPageChange(page - 1)}
                className={`${buttonStyle} hover:bg-[#4C1A42] hover:text-white active:bg-[#4C1A42] active:scale-95`}
            >
                <ChevronLeft size={22} />
            </button>

            {visiblePages.map((number, index) => (
                <Fragment key={number}>
                    {index > 0 &&
                    number - visiblePages[index - 1] > 1 && (
                    <span>...</span>
                    )}

        <button
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPageChange(number)}
            className={`${buttonStyle} min-w-10 ${
                page === number
                    ? "bg-[#4C1A42] text-white"
                    : "hover:bg-slate-100"
            }`}
        >
            {number + 1}
        </button>

    </Fragment>
))}

            <button
                aria-label="Next page"
                disabled={page >= totalPages - 1}
                onClick={() => onPageChange(page + 1)}
                className={`${buttonStyle} hover:bg-[#007C80] hover:text-white active:bg-[#007C80] active:scale-95`}
            >
                <ChevronRight size={22} />
            </button>

        </nav>
    );
}

export default Pagination;