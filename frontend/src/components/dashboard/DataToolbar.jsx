const DataToolbar = ({ left, right }) => {
    return (
        <div className="flex flex-col gap-4 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-3">
                {left}
            </div>

            <div className="flex items-center gap-3">
                {right}
            </div>
        </div>
    );
};

export default DataToolbar;