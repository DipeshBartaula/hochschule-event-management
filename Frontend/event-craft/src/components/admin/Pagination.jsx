import React from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

/**
 * Reusable Pagination Component
 * @param {number} currentPage - Current page number (1-indexed)
 * @param {number} totalPages - Total number of pages
 * @param {Function} onPageChange - Callback when page changes
 * @param {number} pageSize - Items per page
 * @param {number} totalItems - Total number of items
 */
export default function Pagination({
    currentPage,
    totalPages,
    onPageChange,
    pageSize = 10,
    totalItems = 0,
}) {
    if (totalPages <= 1) return null;

    const startItem = (currentPage - 1) * pageSize + 1;
    const endItem = Math.min(currentPage * pageSize, totalItems);

    // Generate page numbers to display (max 5 pages)
    const getPageNumbers = () => {
        const pages = [];
        const maxPagesToShow = 5;

        if (totalPages <= maxPagesToShow) {
            // Show all pages if total is less than max
            for (let i = 1; i <= totalPages; i++) {
                pages.push(i);
            }
        } else {
            // Show pages around current page
            let startPage = Math.max(1, currentPage - 2);
            let endPage = Math.min(totalPages, currentPage + 2);

            // Adjust if we're near the start or end
            if (currentPage <= 3) {
                endPage = maxPagesToShow;
            } else if (currentPage >= totalPages - 2) {
                startPage = totalPages - maxPagesToShow + 1;
            }

            for (let i = startPage; i <= endPage; i++) {
                pages.push(i);
            }
        }

        return pages;
    };

    return (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 mt-6 bg-white rounded-xl shadow-sm border border-gray-100 p-4">
            <div className="text-sm text-gray-500 text-center sm:text-left">
                Showing <span className="font-medium text-emerald-600">{startItem}</span> to{" "}
                <span className="font-medium text-emerald-600">{endItem}</span> of{" "}
                <span className="font-medium text-emerald-600">{totalItems}</span> results
            </div>

            <div className="flex items-center gap-2 flex-wrap justify-center">
                <button
                    onClick={() => onPageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-200 shadow-sm"
                >
                    <FaChevronLeft className="sm:mr-1" />
                    <span className="hidden sm:inline">Previous</span>
                </button>

                {/* Page Numbers - hidden on mobile */}
                <div className="hidden sm:flex items-center gap-1">
                    {getPageNumbers().map((pageNum) => (
                        <button
                            key={pageNum}
                            onClick={() => onPageChange(pageNum)}
                            className={`w-10 h-10 cursor-pointer rounded-lg text-sm font-medium transition-all shadow-sm ${currentPage === pageNum
                                ? 'bg-emerald-500 text-white shadow-emerald-200'
                                : 'bg-white text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 border border-gray-200 hover:border-emerald-200'
                                }`}
                        >
                            {pageNum}
                        </button>
                    ))}
                </div>

                {/* Mobile page indicator */}
                <span className="sm:hidden text-sm text-gray-600 font-medium px-3">
                    {currentPage} / {totalPages}
                </span>

                <button
                    onClick={() => onPageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="inline-flex cursor-pointer items-center justify-center rounded-lg bg-white border border-gray-200 px-3 py-2 text-sm font-medium text-gray-600 hover:bg-emerald-50 hover:text-emerald-600 hover:border-emerald-200 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-white disabled:hover:text-gray-600 disabled:hover:border-gray-200 shadow-sm"
                >
                    <span className="hidden sm:inline">Next</span>
                    <FaChevronRight className="sm:ml-1" />
                </button>
            </div>
        </div>
    );
}
