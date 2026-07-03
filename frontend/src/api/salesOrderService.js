import axiosClient from './axiosClient'

const salesOrderService = {
  getAll: () => axiosClient.get('/SalesOrder'),
  getById: (id) => axiosClient.get(`/SalesOrder/${id}`),
  create: (payload) => axiosClient.post('/SalesOrder', payload),
  update: (id, payload) => axiosClient.put(`/SalesOrder/${id}`, payload),
  remove: (id) => axiosClient.delete(`/SalesOrder/${id}`),
}

export default salesOrderService