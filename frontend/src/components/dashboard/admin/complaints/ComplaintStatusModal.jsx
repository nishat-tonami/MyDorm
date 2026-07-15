import { useEffect, useState } from "react";

import Modal from "../../Modal";

const ComplaintStatusModal = ({
    open,
    onClose,
    complaint,
    loading,
    onSubmit,
}) => {

    const [status, setStatus] = useState("pending");

    useEffect(() => {
        if (complaint) {
            setStatus(complaint.status);
        }
    }, [complaint]);

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Update Complaint Status"
            size="sm"
        >
            {complaint && (

                <form
                    className="space-y-6"
                    onSubmit={(e) => {
                        e.preventDefault();
                        onSubmit(status);
                    }}
                >

                    <div>

                        <label className="mb-2 block text-sm font-medium">
                            Status
                        </label>

                        <select
                            value={status}
                            onChange={(e) => setStatus(e.target.value)}
                            className="w-full rounded-xl border border-gray-300 px-4 py-2"
                        >
                            <option value="pending">Pending</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="rejected">Rejected</option>
                        </select>

                    </div>

                    <div className="flex justify-end gap-3">

                        <button
                            type="button"
                            onClick={onClose}
                            className="rounded-xl border border-gray-300 px-5 py-2"
                        >
                            Cancel
                        </button>

                        <button
                            disabled={loading}
                            className="rounded-xl bg-primary px-5 py-2 text-white"
                        >
                            {loading
                                ? "Updating..."
                                : "Update"}
                        </button>

                    </div>

                </form>

            )}
        </Modal>
    );
};

export default ComplaintStatusModal;