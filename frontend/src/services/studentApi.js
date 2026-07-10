import axiosInstance from '../api/axiosInstance';

const ROOM_CHANGE_BASE = '/room-changes';

export const studentApi = {
  getMyProfile: () => axiosInstance.get('/student/profile'),

  getApplicationStatus: () => axiosInstance.get('/student/applications'),

  applyForSeat: (payload) => axiosInstance.post('/student/applications', payload),

  getMyAllocation: () => axiosInstance.get('/student/allocation'),

  getNotices: () => axiosInstance.get('/student/notices'),

  getMealPlans: () => axiosInstance.get('/student/meal-plans'),

  getMyComplaints: () => axiosInstance.get('/complaints/mine'),

  submitComplaint: (payload) => axiosInstance.post('/complaints', payload),

  getMyRoomChanges: () => axiosInstance.get(`${ROOM_CHANGE_BASE}/mine`),

  submitRoomChange: (payload) => axiosInstance.post(ROOM_CHANGE_BASE, payload),
};