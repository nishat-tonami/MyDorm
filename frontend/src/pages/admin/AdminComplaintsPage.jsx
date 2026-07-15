import { useEffect, useMemo, useState } from "react";

import Breadcrumb from "../../components/dashboard/Breadcrumb";
import LoadingState from "../../components/dashboard/LoadingState";

import ComplaintStats from "../../components/dashboard/admin/complaints/ComplaintStats";
import ComplaintFilters from "../../components/dashboard/admin/complaints/ComplaintFilters";
import ComplaintTable from "../../components/dashboard/admin/complaints/ComplaintTable";
import ViewComplaintModal from "../../components/dashboard/admin/complaints/ViewComplaintModal";
import ComplaintStatusModal from "../../components/dashboard/admin/complaints/ComplaintStatusModal";

import {
    showSuccessToast,
    showErrorToast,
} from "../../utils/toast";

import { adminApi } from "../../services/adminApi";

const AdminComplaintsPage = () => {

    const [loading, setLoading] = useState(true);

    const [complaints, setComplaints] = useState([]);

    const [search, setSearch] = useState("");

    const [status, setStatus] = useState("all");

    const [selectedComplaint, setSelectedComplaint] = useState(null);

    const [statusOpen, setStatusOpen] = useState(false);

    const [statusLoading, setStatusLoading] = useState(false);

    const [statusComplaint, setStatusComplaint] = useState(null);

    const [viewOpen, setViewOpen] = useState(false);

    const [viewLoading, setViewLoading] = useState(false);

    const fetchComplaints = async () => {

        try {

            setLoading(true);

            const { data } = await adminApi.getComplaints();

            setComplaints(data.complaints);

        } catch (err) {

            console.error(err);

            showErrorToast(
                err.response?.data?.message ||
                "Failed to load complaints."
            );

        } finally {

            setLoading(false);

        }

    };

    const handleView = async (complaint) => {

        try {

            setSelectedComplaint(null);
            setViewOpen(true);
            setViewLoading(true);

            const { data } =
                await adminApi.getComplaintDetails(
                    complaint.id
                );

            setSelectedComplaint(data);

        } catch (err) {

            showErrorToast(
                err.response?.data?.message ||
                "Failed to load complaint."
            );

            setViewOpen(false);

        } finally {

            setViewLoading(false);

        }

    };

    const handleStatus = (complaint) => {

        setStatusComplaint(complaint);

        setStatusOpen(true);

    };

    const handleStatusSubmit = async (status) => {

        try {

            setStatusLoading(true);

            const { data } =
                await adminApi.updateComplaintStatus(
                    statusComplaint.id,
                    { status }
                );

            showSuccessToast(data.message);

            setStatusOpen(false);

            await fetchComplaints();

        } catch (err) {

            showErrorToast(
                err.response?.data?.message ||
                "Failed to update complaint."
            );

        } finally {

            setStatusLoading(false);

        }

    };

    useEffect(() => {

        fetchComplaints();

    }, []);

    const filteredComplaints = useMemo(() => {

        return complaints.filter((complaint) => {

            const keyword = search.trim().toLowerCase();

            const matchesSearch =
                keyword === "" ||
                complaint.student_name.toLowerCase().includes(keyword) ||
                complaint.reg_number.toLowerCase().includes(keyword) ||
                complaint.subject.toLowerCase().includes(keyword);

            const matchesStatus =
                status === "all" ||
                complaint.status === status;

            return matchesSearch && matchesStatus;

        });

    }, [complaints, search, status]);

    if (loading) return <LoadingState />;

    return (
        <div className="space-y-8">

            <Breadcrumb
                items={[
                    {
                        label: "Dashboard",
                        href: "/admin",
                    },
                    {
                        label: "Complaints",
                    },
                ]}
            />

            <ComplaintStats complaints={complaints} />

            <ComplaintFilters
                search={search}
                setSearch={setSearch}
                status={status}
                setStatus={setStatus}
            />

            <ComplaintTable
                complaints={filteredComplaints}
                onView={handleView}
                onStatus={handleStatus}
            />

            <ViewComplaintModal
                open={viewOpen}
                onClose={() => {
                    setViewOpen(false);
                    setSelectedComplaint(null);
                }}
                complaint={selectedComplaint}
                loading={viewLoading}
            />

            <ComplaintStatusModal
                open={statusOpen}
                onClose={() => {
                    setStatusOpen(false);
                    setStatusComplaint(null);
                }}
                complaint={statusComplaint}
                loading={statusLoading}
                onSubmit={handleStatusSubmit}
            />

        </div>
    );

};

export default AdminComplaintsPage;