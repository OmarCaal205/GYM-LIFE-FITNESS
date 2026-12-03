const TOKEN_KEY = 'lifefitness:admin-token'

export function assetUrl(src) {
  if (!src) return ''
  if (/^(https?:|data:)/.test(src)) return src
  const base = import.meta.env.BASE_URL || '/'
  return src.startsWith('/') ? base + src.slice(1) : src
}

export function getToken() {
  return sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) sessionStorage.setItem(TOKEN_KEY, token)
  else sessionStorage.removeItem(TOKEN_KEY)
}

async function request(url, { method = 'GET', body, auth = false } = {}) {
  const headers = {}
  if (auth) headers['x-admin-token'] = getToken() || ''
  if (body !== undefined) headers['Content-Type'] = 'application/json'
  let response
  try {
    response = await fetch(url, {
      method,
      headers,
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    const error = new Error('No hay conexión con el servidor. Abre el sitio con npm run dev.')
    error.status = 0
    throw error
  }
  const data = await response.json().catch(() => ({}))
  if (!response.ok) {
    const error = new Error(data.error || 'No se pudo completar la acción.')
    error.status = response.status
    throw error
  }
  return data
}

export const adminApi = {
  status: () => request('/api/admin/status'),
  session: () => request('/api/admin/session', { auth: true }),
  setup: (password) => request('/api/admin/setup', { method: 'POST', body: { password } }),
  login: (password) => request('/api/admin/login', { method: 'POST', body: { password } }),
  publish: (content) => request('/api/content', { method: 'POST', body: content, auth: true }),
  images: () => request('/api/images', { auth: true }),
  upload: (name, dataUrl) => request('/api/upload', { method: 'POST', body: { name, dataUrl }, auth: true }),
  attendance: {
    list: () => request('/api/attendance', { auth: true }),
    create: (body) => request('/api/attendance', { method: 'POST', body, auth: true }),
    update: (id, body) => request(`/api/attendance/${id}`, { method: 'PATCH', body, auth: true }),
    remove: (id) => request(`/api/attendance/${id}`, { method: 'DELETE', auth: true }),
    removeReply: (id, replyId) => request(`/api/attendance/${id}/responses/${replyId}`, { method: 'DELETE', auth: true }),
  },
}

export const attendanceApi = {
  get: (id) => request(`/api/attendance/${id}`),
  reply: (id, body) => request(`/api/attendance/${id}/reply`, { method: 'POST', body }),
}
