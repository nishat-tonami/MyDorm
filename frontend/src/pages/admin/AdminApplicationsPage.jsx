import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";

import { adminApi } from "../../services/adminApi";
import { showSuccessToast, showErrorToast } from "../../utils/toast";

import ApplicationsTable from "../../components/dashboard/admin/applications/ApplicationsTable";
import DataToolbar from "../../components/dashboard/DataToolbar";
import LoadingState from "../../components/dashboard/LoadingState";
import SearchInput from "../../components/dashboard/SearchInput";
import StatusTabs from "../../components/dashboard/StatusTabs";
import ViewApplicationModal from "../../components/dashboard/admin/applications/ViewApplicationModal";
import ReviewApplicationModal from "../../components/dashboard/admin/applications/ReviewApplicationModal";

const statusTabs = [
    { label: "All", value: "all" },
    { label: "Pending", value: "pending" },
    { label: "Approved", value: "approved" },
    { label: "Waitlisted", value: "waitlisted" },
    { label: "Rejected", value: "rejected" }
];

const AdminApplicationsPage = () => {

    const navigate = useNavigate();

    const [applications, setApplications] = useState([]);
    const [loading, setLoading] = useState(true);

    const [selectedStatus, setSelectedStatus] = useState("all");
    const [search, setSearch] = useState("");

    const [viewApplication, setViewApplication] = useState(null);
    const [reviewApplication, setReviewApplication] = useState(null);

    const [viewModalOpen, setViewModalOpen] = useState(false);
    const [reviewModalOpen, setReviewModalOpen] = useState(false);

    const [viewLoading, setViewLoading] = useState(false);
    const [reviewLoading, setReviewLoading] = useState(false);

    useEffect(() => {
        fetchApplications();
    }, []);

    const fetchApplications = async () => {
        try {
            setLoading(true);
            const response = await adminApi.getApplications();
            setApplications(response.data);
        } finally {
            setLoading(false);
        }
    };

    const handleView = async (application) => {
        setViewModalOpen(true);
        setViewLoading(true);
        setViewApplication(null);

        try {
            const response = await adminApi.getApplicationDetails(application.id);
            setViewApplication(response.data);
        } catch {
            setViewModalOpen(false);
        } finally {
            setViewLoading(false);
        }
    };

    const handleReviewSubmit = async (data) => {
        try {
            setReviewLoading(true);

            const res = await adminApi.reviewApplication(reviewApplication.id, data);

            showSuccessToast(res.data.message);

            await fetchApplications();

            setReviewModalOpen(false);

            if (data.status === "approved") {
                navigate(`/admin/applications/${reviewApplication.id}/allocate`);
            } else {
                setReviewApplication(null);
            }

        } catch (err) {

            showErrorToast(
                err.response?.data?.message || "Failed to review application"
            );

        } finally {
            setReviewLoading(false);
        }
    };

    const handlePromote = async (application) => {
        try {
            const res = await adminApi.promoteApplication(application.id);

            showSuccessToast(res.data.message);

            await fetchApplications();

        } catch (err) {
            showErrorToast(
                err.response?.data?.message ||
                "Failed to promote application"
            );
        }
    };

    const filteredApplications = useMemo(() => {

        return applications.filter((application) => {

            const matchesStatus =
                selectedStatus === "all" ||
                application.status === selectedStatus;

            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                keyword === "" ||
                application.name.toLowerCase().includes(keyword) ||
                application.reg_number.toLowerCase().includes(keyword);

            return matchesStatus && matchesSearch;

        });

    }, [applications, selectedStatus, search]);

    if (loading) return <LoadingState />;

    return (
        <div className="space-y-8">

            <DataToolbar
                left={
                    <StatusTabs
                        tabs={statusTabs}
                        value={selectedStatus}
                        onChange={setSelectedStatus}
                    />
                }
                right={
                    <SearchInput
                        value={search}
                        onChange={setSearch}
                        placeholder="Search by student name or registration number..."
                    />
                }
            />

            <ApplicationsTable
                applications={filteredApplications}
                onView={handleView}
                onReview={(application) => {
                    setReviewApplication(application);
                    setReviewModalOpen(true);
                }}
                onAllocate={(application) =>
                    navigate(`/admin/applications/${application.id}/allocate`)
                }
                onPromote={handlePromote}
            />

            <ViewApplicationModal
                open={viewModalOpen}
                onClose={() => {
                    setViewModalOpen(false);
                    setViewApplication(null);
                }}
                application={viewApplication}
                loading={viewLoading}
            />

            <ReviewApplicationModal
                open={reviewModalOpen}
                onClose={() => {
                    setReviewModalOpen(false);
                    setReviewApplication(null);
                }}
                application={reviewApplication}
                onSubmit={handleReviewSubmit}
                loading={reviewLoading}
            />

        </div>
    );
};

export default AdminApplicationsPage;