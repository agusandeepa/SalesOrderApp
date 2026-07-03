import axiosClient from './axiosClient'

const itemService = {
  getAll: () => axiosClient.get('/Item'),
  getById: (id) => axiosClient.get(`/Item/${id}`),
  create: (payload) => axiosClient.post('/Item', payload),
  update: (id, payload) => axiosClient.put(`/Item/${id}`, payload),
  remove: (id) => axiosClient.delete(`/Item/${id}`),
}

export default itemService