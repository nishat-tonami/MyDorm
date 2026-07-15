import axiosInstance from "../api/axiosInstance";

export const adminApi = {
    getDashboardOverview: () =>
        axiosInstance.get("/admin/dashboard"),

    getApplications: () =>
        axiosInstance.get("/admin/applications"),

    reviewApplication: (id, data) =>
        axiosInstance.put(`/admin/applications/${id}`, data),
    
    getApplicationDetails: (id) =>
        axiosInstance.get(`/admin/applications/${id}`),
    
    getDormHierarchy: () =>
        axiosInstance.get(`/admin/dorm`),
    
    promoteApplication: (id) =>
        axiosInstance.put(`/admin/applications/${id}/promote`),
    
    addBuilding: (payload) =>
        axiosInstance.post("/admin/buildings", payload),
    
    updateBuilding: (id, data) =>
        axiosInstance.patch(`/admin/buildings/${id}`, data),

    updateBuildingStatus: (id, status) =>
    axiosInstance.patch(`/admin/buildings/${id}/status`, { status }),

updateBlockStatus: (id, status) =>
    axiosInstance.patch(`/admin/blocks/${id}/status`, { status }),

updateRoomStatus: (id, status) =>
    axiosInstance.patch(`/admin/rooms/${id}/status`, { status }),
    
    deleteBuilding: (id) =>
        axiosInstance.delete(`/admin/buildings/${id}`),

    allocateBed: (applicationId, data) =>
        axiosInstance.put(
            `/admin/applications/${applicationId}/allocate`,
            data
        ),

    getAllocations: (params) =>
        axiosInstance.get("/admin/allocations", {
            params,
        }),

    getAllocationDetails: (id) =>
        axiosInstance.get(`/admin/allocations/${id}`),

    vacateAllocation: (id) =>
        axiosInstance.patch(`/admin/allocations/${id}/vacate`),

    getBeds: () =>
        axiosInstance.get("/admin/beds"),

    getAvailableBeds: () =>
        axiosInstance.get("/admin/beds/available"),
    getComplaints: () =>
        axiosInstance.get("/complaints"),

    getComplaintDetails: (id) =>
        axiosInstance.get(`/complaints/${id}`),

    updateComplaintStatus: (id, data) =>
        axiosInstance.put(`/complaints/${id}/status`, data),
};