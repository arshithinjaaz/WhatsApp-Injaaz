import axios from 'axios'

// Use environment variable for API URL, fallback to relative path for same-domain deployment
// In production (same domain), use '/api' - no need for VITE_API_URL
const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token')
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token')
      window.location.href = '/login'
    }
    return Promise.reject(error)
  }
)

// ==========================================
// TEMPLATE API
// ==========================================

export const templateApi = {
  // Get all templates
  getAll: (params = {}) => api.get('/templates', { params }),
  
  // Get single template
  getById: (id) => api.get(`/templates/${id}`),
  
  // Create template
  create: (data) => api.post('/templates', data),
  
  // Update template
  update: (id, data) => api.put(`/templates/${id}`, data),
  
  // Delete template
  delete: (id) => api.delete(`/templates/${id}`),
  
  // Submit to Meta for approval
  submit: (id) => api.post(`/templates/${id}/submit`),
  
  // Sync templates from Meta
  sync: () => api.post('/templates/sync'),
  
  // Check template status
  checkStatus: (id) => api.get(`/templates/${id}/status`),
}

// ==========================================
// WEBHOOK API
// ==========================================

export const webhookApi = {
  // Get webhook status
  getStatus: () => api.get('/webhook/status'),
}

// ==========================================
// BROADCAST API (Extended)
// ==========================================

export const broadcastApi = {
  // Send immediately
  send: (data) => api.post('/broadcast/send', data),
  
  // Schedule for later
  schedule: (data) => api.post('/broadcast/schedule', data),
  
  // Get history
  getHistory: (params) => api.get('/broadcast/history', { params }),
  
  // Get scheduled broadcasts
  getScheduled: () => api.get('/broadcast/scheduled'),
  
  // Get queue stats
  getQueueStats: () => api.get('/broadcast/queue/stats'),
  
  // Get single broadcast
  getById: (id) => api.get(`/broadcast/${id}`),
  
  // Cancel broadcast
  cancel: (id) => api.post(`/broadcast/${id}/cancel`),
  
  // Pause broadcast
  pause: (id) => api.post(`/broadcast/${id}/pause`),
  
  // Resume broadcast
  resume: (id) => api.post(`/broadcast/${id}/resume`),
}

// ==========================================
// IMPORT API
// ==========================================

export const importApi = {
  // Preview import
  preview: (file) => {
    const formData = new FormData()
    formData.append('file', file)
    return api.post('/import/contacts/preview', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  
  // Import contacts
  import: (file, options = {}) => {
    const formData = new FormData()
    formData.append('file', file)
    if (options.tagIds) {
      formData.append('tagIds', JSON.stringify(options.tagIds))
    }
    formData.append('skipDuplicates', options.skipDuplicates ?? true)
    formData.append('updateExisting', options.updateExisting ?? false)
    return api.post('/import/contacts', formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
  },
  
  // Get template
  getTemplate: () => api.get('/import/template', { responseType: 'blob' }),
}

// ==========================================
// CONTACT API (Extended)
// ==========================================

export const contactApi = {
  getAll: (params) => api.get('/contacts', { params }),
  getById: (id) => api.get(`/contacts/${id}`),
  getSendStatus: (id) => api.get(`/contacts/${id}/send-status`),
  create: (data) => api.post('/contacts', data),
  update: (id, data) => api.put(`/contacts/${id}`, data),
  delete: (id) => api.delete(`/contacts/${id}`),
  
  // Opt-out contact
  optOut: (id, reason) => api.post(`/contacts/${id}/opt-out`, { reason }),
  
  // Opt-in contact
  optIn: (id) => api.post(`/contacts/${id}/opt-in`),
}

// ==========================================
// USER API (Admin Only)
// ==========================================

export const userApi = {
  getAll: (params) => api.get('/users', { params }),
  getById: (id) => api.get(`/users/${id}`),
  update: (id, data) => api.put(`/users/${id}`, data),
  delete: (id) => api.delete(`/users/${id}`),
  getStats: () => api.get('/users/stats'),
}
