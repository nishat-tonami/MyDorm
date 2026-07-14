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

    allocateBed: (id, data) =>
        axiosInstance.put(`/admin/applications/${id}/allocate`, data),
    
    addBuilding: (payload) =>
        axiosInstance.post("/admin/buildings", payload),
    
    updateBuilding: (id, data) =>
        axiosInstance.patch(`/admin/buildings/${id}`, data),
    
    deleteBuilding: (id) =>
        axiosInstance.delete(`/admin/buildings/${id}`),

    getBeds: () =>
        axiosInstance.get("/admin/beds"),

    allocateBed: (applicationId, data) =>
        axiosInstance.put(
            `/admin/applications/${applicationId}/allocate`,
            data
        ),
    getAvailableBeds: () =>
        axiosInstance.get("/admin/beds/available"),
};