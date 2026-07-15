const cards = [
    {
        key: "total",
        label: "Total",
        color: "text-gray-900",
    },
    {
        key: "pending",
        label: "Pending",
        color: "text-amber-500",
    },
    {
        key: "in_progress",
        label: "In Progress",
        color: "text-blue-600",
    },
    {
        key: "resolved",
        label: "Resolved",
        color: "text-green-600",
    },
];

const ComplaintStats = ({ complaints }) => {
    const stats = {
        total: complaints.length,
        pending: complaints.filter(c => c.status === "pending").length,
        in_progress: complaints.filter(c => c.status === "in_progress").length,
        resolved: complaints.filter(c => c.status === "resolved").length,
    };

    return (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map(card => (
                <div
                    key={card.key}
                    className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm"
                >
                    <p className="text-sm text-gray-500">
                        {card.label}
                    </p>

                    <h2 className={`mt-2 text-3xl font-bold ${card.color}`}>
                        {stats[card.key]}
                    </h2>
                </div>
            ))}
        </div>
    );
};

export default ComplaintStats;