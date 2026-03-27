import api from './axios'

export const getInventoryLogs = () => api.get('/InventoryLogs')
