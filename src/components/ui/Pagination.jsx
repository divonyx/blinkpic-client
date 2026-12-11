import { ChevronLeft, ChevronRight } from "lucide-react";

const Pagination = ({
  currentPage,
  totalPages = 10,
  onPageChange,
  itemName = "items",
  currentCount,
  totalCount,
  variant = "default"
}) => {
  const isRose = variant === "rose";

  const handlePrevious = () => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  const handleNext = () => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  const pages = [];

  for (let i = 1; i <= totalPages; i++) {
    if (
      i === 1 ||
      i === totalPages ||
      (i >= currentPage - 1 && i <= currentPage + 1)
    ) {
      pages.push(i);
    } else if (
      (i === currentPage - 2 && i > 1) ||
      (i === currentPage + 2 && i < totalPages)
    ) {
      pages.push("...");
    }
  }

  const displayPages = pages.filter(
    (page, index, array) =>
      page !== "..." || array[index - 1] !== "..."
  );

  return (
    <div
      className={`border-t px-6 py-4 flex items-center justify-between flex-wrap gap-4 ${isRose ? "border-rose-100/10" : "border-slate-200"
        }`}
    >
      {currentCount !== undefined && totalCount !== undefined && (
        <p className="text-sm text-slate-500">
          Showing {currentCount} of {totalCount} {itemName}
        </p>
      )}

      <div className="flex items-center gap-2">
        {/* Previous */}
        <button
          onClick={handlePrevious}
          disabled={currentPage === 1}
          className={`p-2 border rounded-lg transition-colors ${isRose ? "border-rose-100/30" : "border-slate-200"
            } ${currentPage === 1
              ? "text-slate-300 cursor-not-allowed"
              : isRose
                ? "text-slate-600 hover:bg-rose-50/20 cursor-pointer"
                : "text-slate-600 hover:bg-slate-50 cursor-pointer"
            }`}
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        {/* Page Numbers */}
        <div className="flex items-center gap-1">
          {displayPages.map((page, idx) => (
            <button
              key={idx}
              onClick={() =>
                typeof page === "number" && onPageChange(page)
              }
              disabled={typeof page !== "number"}
              className={`w-10 h-10 flex items-center justify-center rounded-lg text-sm font-medium transition-colors ${page === currentPage
                ? isRose
                  ? "bg-gradient-to-r from-amber-400 to-rose-500 text-white shadow-sm cursor-pointer"
                  : "bg-indigo-600 text-white cursor-pointer"
                : page === "..."
                  ? "text-slate-400 cursor-default"
                  : isRose
                    ? "text-slate-600 hover:bg-rose-50/20 cursor-pointer"
                    : "text-slate-600 hover:bg-slate-50 cursor-pointer"
                }`}
            >
              {page}
            </button>
          ))}
        </div>

        {/* Next */}
        <button
          onClick={handleNext}
          disabled={currentPage === totalPages}
          className={`p-2 border rounded-lg transition-colors ${isRose ? "border-rose-100/30" : "border-slate-200"
            } ${currentPage === totalPages
              ? "text-slate-300 cursor-not-allowed"
              : isRose
                ? "text-slate-600 hover:bg-rose-50/20 cursor-pointer"
                : "text-slate-600 hover:bg-slate-50 cursor-pointer"
            }`}
        >
          <ChevronRight className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
};

export default Pagination;