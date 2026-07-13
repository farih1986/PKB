import axiosClient from './axiosClient'

export const murojaahApi = {
  evaluate: (formData) =>
    axiosClient.post('/murojaah/evaluate', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }),

  getSessionDetail: (sessionId) =>
    axiosClient.get(`/murojaah/sessions/${sessionId}`),

  getHistory: (page = 1, limit = 10) =>
    axiosClient.get('/murojaah/history', { params: { page, limit } }),

  getStatistics: () =>
    axiosClient.get('/murojaah/statistics'),
  
  deleteSession: (sessionId) =>
    axiosClient.delete(`/murojaah/sessions/${sessionId}`),
}
