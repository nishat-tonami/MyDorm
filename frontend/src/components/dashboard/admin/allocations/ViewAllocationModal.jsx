import Modal from "../../Modal";
import StatusBadge from "../../StatusBadge";

const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString();
};

const Row = ({ label, value }) => (
    <div className="flex justify-between border-b border-gray-100 py-3">
        <span className="text-gray-500">{label}</span>
        <span className="font-medium text-gray-900">{value}</span>
    </div>
);

const ViewAllocationModal = ({
    open,
    onClose,
    allocation,
    loading,
}) => {

    if (!open) return null;

    if (loading) {
        return (
            <Modal
                open={open}
                onClose={onClose}
                title="Allocation Details"
            >
                <div className="py-10 text-center text-gray-500">
                    Loading allocation details...
                </div>
            </Modal>
        );
    }

    if (!allocation) return null;

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Allocation Details"
        >
            <div className="space-y-8">

                <section>
                    <h3 className="mb-4 text-lg font-semibold">
                        Student Information
                    </h3>

                    <Row label="Name" value={allocation.name} />
                    <Row label="Registration" value={allocation.reg_number} />
                    <Row label="Department" value={allocation.department} />
                    <Row label="Session" value={allocation.session} />
                    <Row label="Email" value={allocation.email} />
                    <Row label="Phone" value={allocation.phone || "-"} />
                </section>

                <section>
                    <h3 className="mb-4 text-lg font-semibold">
                        Allocation Information
                    </h3>

                    <Row label="Building" value={allocation.building_name} />
                    <Row label="Block" value={allocation.block_name} />
                    <Row label="Room" value={allocation.room_number} />
                    <Row label="Bed" value={allocation.bed_number} />
                    <Row label="Allocated" value={formatDate(allocation.start_date)} />
                    <Row label="Ended" value={formatDate(allocation.end_date)} />

                    {allocation.status === "inactive" && (
                        <>
                            <Row
                                label="End action"
                                value={
                                    allocation.end_action
                                        ? allocation.end_action.replaceAll("_", " ")
                                        : "-"
                                }
                            />
                            <Row
                                label="Reason"
                                value={allocation.end_reason || "-"}
                            />
                            <Row
                                label="Processed by"
                                value={allocation.ended_by_name || "-"}
                            />
                        </>
                    )}

                    <div className="flex justify-between py-3">
                        <span className="text-gray-500">Status</span>
                        <StatusBadge status={allocation.status} />
                    </div>
                </section>

            </div>
        </Modal>
    );
};

export default ViewAllocationModal;