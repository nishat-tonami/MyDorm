const statusStyles = {
    available:
        "border-green-500 bg-green-50 text-green-700 hover:bg-green-100",

    occupied:
        "border-red-500 bg-red-50 text-red-700 cursor-not-allowed",

    maintenance:
        "border-yellow-500 bg-yellow-50 text-yellow-700 cursor-not-allowed"
};

const BedButton = ({ bed, selected, onSelect }) => {
    return (
        <button
            disabled={bed.status !== "available"}
            onClick={() => onSelect(bed)}
            className={`
                h-12 rounded-xl border text-sm font-semibold transition
                ${selected
                    ? "border-primary bg-primary text-white shadow-md"
                    : statusStyles[bed.status]
}
            `}
        >
            {bed.bed_number}
        </button>
    );
};

export default BedButton;