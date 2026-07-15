import axiosInstance from "../api/axiosInstance";

export const adminApi = {
    // =========================
    // Dashboard
    // =========================
    getDashboardOverview: () =>
        axiosInstance.get("/admin/dashboard"),

    // =========================
    // Applications
    // =========================
    getApplications: () =>
        axiosInstance.get("/admin/applications"),

    getApplicationDetails: (id) =>
        axiosInstance.get(`/admin/applications/${id}`),

    reviewApplication: (id, data) =>
        axiosInstance.put(`/admin/applications/${id}`, data),

    promoteApplication: (id) =>
        axiosInstance.put(`/admin/applications/${id}/promote`),

    allocateBed: (applicationId, data) =>
        axiosInstance.put(
            `/admin/applications/${applicationId}/allocate`,
            data
        ),

    // =========================
    // Dorm Management
    // =========================
    getDormHierarchy: () =>
    axiosInstance.get("/admin/dorm"),

addBuilding: (payload) =>
    axiosInstance.post("/admin/buildings", payload),

updateBuilding: (id, data) =>
    axiosInstance.patch(
        `/admin/buildings/${id}`,
        data
    ),

deleteBuilding: (id) =>
    axiosInstance.delete(
        `/admin/buildings/${id}`
    ),

updateBuildingStatus: (id, status) =>
    axiosInstance.patch(
        `/admin/buildings/${id}/status`,
        { status }
    ),

updateBlockStatus: (id, status) =>
    axiosInstance.patch(
        `/admin/blocks/${id}/status`,
        { status }
    ),

updateRoomStatus: (id, status) =>
    axiosInstance.patch(
        `/admin/rooms/${id}/status`,
        { status }
    ),

    // =========================
    // Beds
    // =========================
    getBeds: () =>
    axiosInstance.get("/admin/beds"),

getAvailableBeds: () =>
    axiosInstance.get("/admin/beds/available"),

updateBedStatus: (id, status) =>
    axiosInstance.put(
        `/admin/beds/${id}/status`,
        { status }
    ),

    // =========================
    // Allocations
    // =========================
    getAllocations: (params) =>
        axiosInstance.get("/admin/allocations", {
            params,
        }),

    getAllocationDetails: (id) =>
        axiosInstance.get(`/admin/allocations/${id}`),

    vacateAllocation: (id) =>
        axiosInstance.patch(`/admin/allocations/${id}/vacate`),

    // =========================
    // Complaints
    // =========================
    getComplaints: () =>
        axiosInstance.get("/admin/complaints"),

    getComplaintDetails: (id) =>
        axiosInstance.get(`/admin/complaints/${id}`),

    updateComplaintStatus: (id, data) =>
    axiosInstance.put(
        `/admin/complaints/${id}/status`,
        data
    ),

    // =========================
    // Students
    // =========================
    createStudent: (payload) =>
        axiosInstance.post("/admin/students", payload),

    getStudents: (params = {}) =>
        axiosInstance.get("/admin/students", {
            params,
        }),

    getStudentDetails: (regNumber) =>
        axiosInstance.get(
            `/admin/students/${encodeURIComponent(regNumber)}`
        ),

    deactivateStudent: (studentId) =>
        axiosInstance.delete(`/admin/students/${studentId}`),

    uploadStudentsBulk: (formData) =>
        axiosInstance.post(
            "/admin/students/bulk",
            formData
        ),

    downloadStudentTemplate: () =>
        axiosInstance.get(
            "/admin/students/bulk-template",
            {
                responseType: "blob",
            }
        ),
};