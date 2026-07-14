import Modal from "../../Modal";
import StatusBadge from "../../StatusBadge";

const InfoRow = ({ label, value }) => (
    <div>
        <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
            {label}
        </p>
        <p className="mt-1 text-sm text-gray-900">
            {value || "—"}
        </p>
    </div>
);

const Section = ({ title, children }) => (
    <section className="rounded-xl border border-gray-200 p-5">
        <h4 className="mb-5 text-base font-semibold">{title}</h4>
        {children}
    </section>
);

const ViewApplicationModal = ({
    open,
    onClose,
    application,
    loading,
}) => {
    return (
        <Modal
            open={open}
            onClose={onClose}
            title="Application Details"
            maxWidth="max-w-4xl"
        >
            {loading ? (
                <div className="py-10 text-center text-gray-500">
                    Loading application details...
                </div>
            ) : application ? (
                <div className="space-y-6">
                    <div className="flex items-start justify-between">
                        <div>
                            <h3 className="text-xl font-semibold">
                                {application.student.name}
                            </h3>

                            <p className="mt-1 text-sm text-gray-500">
                                {application.student.reg_number}
                            </p>

                            <p className="mt-1 text-sm text-gray-500">
                                Applied on{" "}
                                {new Date(
                                    application.applied_at
                                ).toLocaleDateString()}
                            </p>
                        </div>

                        <StatusBadge status={application.status} />
                    </div>

                    <Section title="Student Information">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <InfoRow
                                label="Email"
                                value={application.student.email}
                            />
                            <InfoRow
                                label="Phone"
                                value={application.student.phone}
                            />
                            <InfoRow
                                label="Department"
                                value={application.student.department}
                            />
                            <InfoRow
                                label="Session"
                                value={application.student.session}
                            />
                        </div>
                    </Section>

                    <Section title="Parents">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <InfoRow
                                label="Father"
                                value={application.applicationInfo.father_name}
                            />
                            <InfoRow
                                label="Father Phone"
                                value={application.applicationInfo.father_phone}
                            />
                            <InfoRow
                                label="Mother"
                                value={application.applicationInfo.mother_name}
                            />
                            <InfoRow
                                label="Mother Phone"
                                value={application.applicationInfo.mother_phone}
                            />
                        </div>
                    </Section>

                    <Section title="Guardian">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
                            <InfoRow
                                label="Name"
                                value={application.applicationInfo.guardian_name}
                            />
                            <InfoRow
                                label="Relation"
                                value={application.applicationInfo.guardian_relation}
                            />
                            <InfoRow
                                label="Phone"
                                value={application.applicationInfo.guardian_phone}
                            />
                        </div>
                    </Section>

                    <Section title="Addresses">
                        <div className="space-y-5">
                            <InfoRow
                                label="Present Address"
                                value={application.applicationInfo.present_address}
                            />

                            <InfoRow
                                label="Permanent Address"
                                value={application.applicationInfo.permanent_address}
                            />
                        </div>
                    </Section>

                    <Section title="Medical Information">
                        <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                            <InfoRow
                                label="Blood Group"
                                value={application.applicationInfo.blood_group}
                            />

                            <InfoRow
                                label="Medical Condition"
                                value={
                                    application.applicationInfo.medical_condition ||
                                    "None"
                                }
                            />

                            <InfoRow
                                label="Declaration"
                                value={
                                    application.applicationInfo
                                        .declaration_accepted
                                        ? "Accepted"
                                        : "Not Accepted"
                                }
                            />
                        </div>
                    </Section>

                    {application.rejection_reason && (
                        <Section title="Rejection Reason">
                            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                                {application.rejection_reason}
                            </div>
                        </Section>
                    )}

                    <div className="flex justify-end border-t border-gray-200 pt-5">
                        <button
                            onClick={onClose}
                            className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium transition hover:bg-gray-50"
                        >
                            Close
                        </button>
                    </div>
                </div>
            ) : null}
        </Modal>
    );
};

export default ViewApplicationModal;