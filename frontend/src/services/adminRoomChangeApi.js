import axiosInstance from '../api/axiosInstance'

export const adminRoomChangeApi = {
    getRequests: () =>
        axiosInstance.get('/admin/room-changes'),

    getAvailableBeds: (params = {}) =>
        axiosInstance.get(
            '/admin/room-changes/available-beds',
            { params }
        ),

    approveRequest: (requestId, newBedId) =>
        axiosInstance.put(
            `/admin/room-changes/${requestId}/approve`,
            { new_bed_id: newBedId }
        ),

    rejectRequest: (requestId, reason) =>
        axiosInstance.put(
            `/admin/room-changes/${requestId}/reject`,
            { reason }
        ),
}
