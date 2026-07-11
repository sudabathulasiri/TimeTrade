import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  headers: { 'Content-Type': 'application/json' },
});

export default api;

export const getMessages = (transactionId) => api.get(`/messages/${transactionId}`);
export const sendMessage = (transactionId, message) => api.post(`/messages/${transactionId}`, { message });
export const markMessagesSeen = (transactionId) => api.post(`/messages/${transactionId}/seen`);
