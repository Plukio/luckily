import axios from 'axios'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api'

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json'
  }
})

// Add user ID to requests
api.interceptors.request.use((config) => {
  const userId = localStorage.getItem('line_user_id')
  if (userId) {
    config.headers['X-User-Id'] = userId
  }
  return config
})

export const ticketService = {
  saveTicket: async (ticketData) => {
    const response = await api.post('/tickets', ticketData)
    return response.data
  },

  getUserTickets: async (userId) => {
    const response = await api.get(`/tickets?user_id=${userId}`)
    return response.data
  }
}

export const rewardService = {
  getUserRewards: async (userId) => {
    const response = await api.get(`/rewards?user_id=${userId}`)
    return response.data
  }
}

export default api

