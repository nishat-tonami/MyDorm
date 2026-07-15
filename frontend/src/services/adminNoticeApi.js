import axiosInstance from '../api/axiosInstance'

export const adminNoticeApi = {
    getNotices: () =>
        axiosInstance.get('/admin/notices'),

    createNotice: (payload) =>
        axiosInstance.post('/admin/notices', payload),

    updateNotice: (noticeId, payload) =>
        axiosInstance.put(
            `/admin/notices/${noticeId}`,
            payload
        ),

    deleteNotice: (noticeId) =>
        axiosInstance.delete(
            `/admin/notices/${noticeId}`
        ),
}
