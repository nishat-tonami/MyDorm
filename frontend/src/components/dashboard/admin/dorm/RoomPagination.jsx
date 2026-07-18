const RoomPagination = ({
    page,
    totalPages,
    totalItems,
    pageSize,
    onPageChange,
}) => {
    if (totalPages <= 1) return null

    const start = (page - 1) * pageSize + 1
    const end = Math.min(page * pageSize, totalItems)

    return (
        <div className="mt-6 flex flex-col gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-sm text-gray-500">
                Showing {start}–{end} of {totalItems} rooms
            </p>

            <div className="flex flex-wrap items-center gap-2">
                <button
                    type="button"
                    disabled={page === 1}
                    onClick={() => onPageChange(page - 1)}
                    className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Previous
                </button>

                <span className="px-2 text-sm font-medium text-gray-600">
                    Page {page} of {totalPages}
                </span>

                <button
                    type="button"
                    disabled={page === totalPages}
                    onClick={() => onPageChange(page + 1)}
                    className="rounded-xl border border-gray-200 px-4 py-2 text-sm font-medium text-gray-600 transition hover:border-primary/30 hover:text-primary disabled:cursor-not-allowed disabled:opacity-40"
                >
                    Next
                </button>
            </div>
        </div>
    )
}

export default RoomPagination
