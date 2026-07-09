import axiosInstance from '../api/axiosInstance'

const ALLOCATION_ENDPOINT = '/student/allocation'
const ROOM_CHANGE_BASE = '/room-changes'

export const studentApi = {
  getApplicationStatus: () => axiosInstance.get('/student/applications'),

  applyForSeat: () => axiosInstance.post('/student/applications'),

  getMyAllocation: () => axiosInstance.get(ALLOCATION_ENDPOINT),

  getNotices: () => axiosInstance.get('/student/notices'),

  getMealPlans: () => axiosInstance.get('/student/meal-plans'),

  getMyComplaints: () => axiosInstance.get('/complaints/mine'),

  submitComplaint: (payload) => axiosInstance.post('/complaints', payload),

  getMyRoomChanges: () => axiosInstance.get(`${ROOM_CHANGE_BASE}/mine`),

  submitRoomChange: (payload) => axiosInstance.post(ROOM_CHANGE_BASE, payload),
}