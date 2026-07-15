import Modal from "../../Modal";
import StatusBadge from "../../StatusBadge";

const Item = ({ label, value }) => (

    <div>

        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {label}
        </p>

        <p className="mt-1 text-sm text-gray-900">
            {value || "-"}
        </p>

    </div>

);

const ViewComplaintModal = ({
    open,
    onClose,
    complaint,
    loading,
}) => {

    return (

        <Modal
            open={open}
            onClose={onClose}
            title="Complaint Details"
            size="lg"
        >

            {loading ? (

                <div className="py-12 text-center">
                    <div className="flex justify-center py-12">
                        <div className="h-7 w-7 animate-spin rounded-full border-4 border-primary border-t-transparent" />
                    </div>
                </div>

            ) : complaint ? (

                <div className="space-y-8">

                    <div>

                        <h3 className="mb-4 text-lg font-semibold">
                            Student Information
                        </h3>

                        <div className="grid gap-5 md:grid-cols-2">

                            <Item
                                label="Student"
                                value={complaint.student_name}
                            />

                            <Item
                                label="Registration"
                                value={complaint.reg_number}
                            />

                            <Item
                                label="Department"
                                value={complaint.department}
                            />

                            <Item
                                label="Session"
                                value={complaint.session}
                            />

                        </div>

                    </div>

                    <div>

                        <h3 className="mb-4 text-lg font-semibold">
                            Complaint
                        </h3>

                        <div className="grid gap-5">

                            <Item
                                label="Subject"
                                value={complaint.subject}
                            />

                            <Item
                                label="Description"
                                value={complaint.description}
                            />

                            <Item
                                label="Submitted"
                                value={
                                    new Date(
                                        complaint.created_at
                                    ).toLocaleString()
                                }
                            />

                            <div>

                                <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-500">
                                    Status
                                </p>

                                <StatusBadge
                                    status={complaint.status}
                                />

                            </div>

                        </div>

                    </div>

                </div>

            ) : null}

        </Modal>

    );

};

export default ViewComplaintModal;