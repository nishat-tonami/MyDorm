import StatusBadge from "../../StatusBadge";

const BedRow = ({ bed }) => {
    return (
        <div className="flex items-center justify-between rounded-lg border border-gray-100 px-4 py-3">
            <span className="font-medium text-gray-800">
                Bed {bed.bed_number}
            </span>

            <StatusBadge status={bed.status} />
        </div>
    );
};

export default BedRow;