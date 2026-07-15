import axiosInstance from '../api/axiosInstance'

export const adminApi = {
    getDashboardOverview: () =>
        axiosInstance.get('/admin/dashboard'),

    getApplications: () =>
        axiosInstance.get('/admin/applications'),

    reviewApplication: (id, data) =>
        axiosInstance.put(
            `/admin/applications/${id}`,
            data
        ),

    getApplicationDetails: (id) =>
        axiosInstance.get(`/admin/applications/${id}`),

    promoteApplication: (id) =>
        axiosInstance.put(
            `/admin/applications/${id}/promote`
        ),

    allocateBed: (applicationId, data) =>
        axiosInstance.put(
            `/admin/applications/${applicationId}/allocate`,
            data
        ),

    getDormHierarchy: () =>
        axiosInstance.get('/admin/dorm'),

    addBuilding: (payload) =>
        axiosInstance.post('/admin/buildings', payload),

    updateBuilding: (id, data) =>
        axiosInstance.patch(
            `/admin/buildings/${id}`,
            data
        ),

    deleteBuilding: (id) =>
        axiosInstance.delete(`/admin/buildings/${id}`),

    getBeds: () =>
        axiosInstance.get('/admin/beds'),

    getAvailableBeds: () =>
        axiosInstance.get('/admin/beds/available'),

    createStudent: (payload) =>
        axiosInstance.post('/admin/students', payload),

    getStudents: (params = {}) =>
        axiosInstance.get('/admin/students', {
            params,
        }),

    getStudentDetails: (regNumber) =>
        axiosInstance.get(
            `/admin/students/${encodeURIComponent(regNumber)}`
        ),

    deactivateStudent: (studentId) =>
        axiosInstance.delete(
            `/admin/students/${studentId}`
        ),

    uploadStudentsBulk: (formData) =>
        axiosInstance.post(
            '/admin/students/bulk',
            formData
        ),

    downloadStudentTemplate: () =>
        axiosInstance.get(
            '/admin/students/bulk-template',
            {
                responseType: 'blob',
            }
        ),
}
