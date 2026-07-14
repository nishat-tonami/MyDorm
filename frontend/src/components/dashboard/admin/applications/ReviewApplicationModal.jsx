import { useEffect, useState } from "react";
import Modal from "../../Modal";

const options = [
    {
        value: "approved",
        title: "Approve",
        description: "Student becomes eligible for bed allocation.",
    },
    {
        value: "waitlisted",
        title: "Waitlist",
        description: "Student is placed on the waiting list.",
    },
    {
        value: "rejected",
        title: "Reject",
        description: "Application is rejected. A reason is required.",
    },
];

const ReviewApplicationModal = ({
    open,
    onClose,
    application,
    onSubmit,
    loading,
}) => {
    const [status, setStatus] = useState("approved");
    const [reason, setReason] = useState("");

    useEffect(() => {
        if (!open) return;

        setStatus("approved");
        setReason("");
    }, [open]);

    const handleSubmit = (e) => {
        e.preventDefault();

        if (status === "rejected" && !reason.trim()) {
            return;
        }

        onSubmit({
            status,
            reason: reason.trim(),
        });
    };

    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Review Application"
            maxWidth="max-w-2xl"
        >
            <form onSubmit={handleSubmit} className="space-y-6">
                <div className="space-y-3">
                    {options.map((option) => (
                        <button
                            key={option.value}
                            type="button"
                            onClick={() => setStatus(option.value)}
                            className={`w-full rounded-xl border p-4 text-left transition ${status === option.value
                                    ? "border-primary bg-primary/5"
                                    : "border-gray-200 hover:border-primary/40"
                                }`}
                        >
                            <div className="font-semibold">
                                {option.title}
                            </div>

                            <p className="mt-1 text-sm text-gray-500">
                                {option.description}
                            </p>
                        </button>
                    ))}
                </div>

                {status === "rejected" && (
                    <div>
                        <label className="mb-2 block text-sm font-medium">
                            Rejection Reason
                        </label>

                        <textarea
                            rows={4}
                            value={reason}
                            onChange={(e) =>
                                setReason(e.target.value)
                            }
                            placeholder="Enter the reason for rejecting this application..."
                            className="w-full rounded-xl border border-gray-300 px-4 py-3 outline-none focus:border-primary"
                            required
                        />
                    </div>
                )}

                <div className="flex justify-end gap-3 border-t border-gray-200 pt-5">
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium hover:bg-gray-50"
                    >
                        Cancel
                    </button>

                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-lg bg-primary px-5 py-2 text-sm font-medium text-white hover:bg-primary/90 disabled:opacity-60"
                    >
                        {loading ? "Submitting..." : "Submit Review"}
                    </button>
                </div>
            </form>
        </Modal>
    );
};

export default ReviewApplicationModal;