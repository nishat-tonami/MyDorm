import Modal from "../../Modal";

const InfoRow = ({ label, value }) => (
    <div>
        <p className="text-xs uppercase text-gray-500">
            {label}
        </p>
        <p className="mt-1 font-medium">
            {value}
        </p>
    </div>
);

const ConfirmAllocationModal = ({
    open,
    application,
    bed,
    onCancel,
    onConfirm
}) => {
    if (!open || !application || !bed) return null;

    return (
        <Modal
            open={open}
            onClose={onCancel}
            title="Confirm Bed Allocation"
            maxWidth="max-w-lg"
        >
            <div className="space-y-6">

                <p className="text-sm text-gray-600">
                    Please confirm this allocation before proceeding.
                </p>

                <div className="grid grid-cols-2 gap-5">

                    <InfoRow
                        label="Student"
                        value={application.student.name}
                    />

                    <InfoRow
                        label="Registration"
                        value={application.student.reg_number}
                    />

                    <InfoRow
                        label="Building"
                        value={bed.building_name}
                    />

                    <InfoRow
                        label="Block"
                        value={bed.block_name}
                    />

                    <InfoRow
                        label="Room"
                        value={bed.room_number}
                    />

                    <InfoRow
                        label="Bed"
                        value={bed.bed_number}
                    />

                </div>

                <div className="flex justify-end gap-3 pt-4">

                    <button
                        onClick={onCancel}
                        className="rounded-xl border border-gray-300 px-5 py-2.5 text-sm font-medium hover:bg-gray-50"
                    >
                        Cancel
                    </button>

                    <button
                        onClick={onConfirm}
                        className="rounded-xl bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary-hover"
                    >
                        Allocate Bed
                    </button>

                </div>

            </div>
        </Modal>
    );
};

export default ConfirmAllocationModal;