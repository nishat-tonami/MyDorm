const StatusTabs = ({ tabs, value, onChange }) => {
    return (
        <div className="flex flex-wrap gap-2">
            {tabs.map((tab) => {
                const isActive = value === tab.value;

                return (
                    <button
                        key={tab.value}
                        type="button"
                        onClick={() => onChange(tab.value)}
                        className={`rounded-full px-4 py-2 text-sm font-medium transition-colors
                            ${isActive
                                ? "bg-primary text-white"
                                : "border border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                            }`}
                    >
                        {tab.label}
                    </button>
                );
            })}
        </div>
    );
};

export default StatusTabs;