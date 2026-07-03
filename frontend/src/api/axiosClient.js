import axios from 'axios'

// Backend API base URL - matches your .NET Core project (Swagger showed port 5016)
export const API_BASE_URL = 'http://localhost:5016/api'

const axiosClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

export default axiosClient