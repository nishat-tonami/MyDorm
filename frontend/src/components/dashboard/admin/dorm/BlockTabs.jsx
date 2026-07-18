const BlockTabs = ({
    blocks,
    selectedBlockId,
    onChange,
}) => {
    if (!blocks?.length) {
        return (
            <div className="rounded-xl border border-dashed border-gray-300 px-4 py-8 text-center text-sm text-gray-500">
                No blocks found in this building.
            </div>
        )
    }

    return (
        <div className="flex gap-2 overflow-x-auto pb-1">
            {blocks.map((block) => {
                const selected =
                    block.id === selectedBlockId

                return (
                    <button
                        key={block.id}
                        type="button"
                        onClick={() => onChange(block.id)}
                        className={`shrink-0 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
                            selected
                                ? "border-primary bg-primary text-white"
                                : "border-gray-200 bg-white text-gray-600 hover:border-primary/30 hover:text-primary"
                        }`}
                    >
                        {block.name}

                        {block.status === "maintenance" && (
                            <span
                                className={`ml-2 inline-block h-2 w-2 rounded-full ${
                                    selected
                                        ? "bg-white"
                                        : "bg-orange-500"
                                }`}
                            />
                        )}
                    </button>
                )
            })}
        </div>
    )
}

export default BlockTabs
