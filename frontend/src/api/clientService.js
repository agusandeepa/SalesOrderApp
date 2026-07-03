import axiosClient from './axiosClient'

const clientService = {
  getAll: () => axiosClient.get('/Client'),
  getById: (id) => axiosClient.get(`/Client/${id}`),
  create: (payload) => axiosClient.post('/Client', payload),
  update: (id, payload) => axiosClient.put(`/Client/${id}`, payload),
  remove: (id) => axiosClient.delete(`/Client/${id}`),
}

export default clientService