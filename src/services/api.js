const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000'

async function request(path, options) {
  const response = await fetch(`${API_BASE_URL}${path}`, options)
  if (!response.ok) {
    let message = `Backend request failed (${response.status})`
    try {
      const body = await response.json()
      if (body.detail) message = body.detail
    } catch {
      // Keep the status-based message when the backend did not return JSON.
    }
    throw new Error(message)
  }
  if (response.status === 204) return null
  return response.json()
}

export const api = {
  health: () => request('/health'),
  modelStatus: () => request('/model/status'),
  detections: (limit = 100) => request(`/detections?limit=${limit}`),
  detectImage: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/detect/image', { method: 'POST', body: form })
  },
  contacts: () => request('/contacts'),
  createContact: (contact) => request('/contacts', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(contact) }),
  updateContact: (id, contact) => request(`/contacts/${id}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(contact) }),
  deleteContact: (id) => request(`/contacts/${id}`, { method: 'DELETE' }),
}

export { API_BASE_URL }
