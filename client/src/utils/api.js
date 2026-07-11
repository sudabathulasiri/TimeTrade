import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export default api;

export const getMessages = (transactionId) => api.get(`/messages/${transactionId}`);
export const sendMessage = (transactionId, formData) => api.post(`/messages/${transactionId}`, formData, {
  headers: { 'Content-Type': 'multipart/form-data' }
});
export const markMessagesSeen = (transactionId) => api.post(`/messages/${transactionId}/seen`);
