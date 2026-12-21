const TOKEN_KEY = 'lifecare_token'
const USER_KEY = 'lifecare_user'

export function getToken() {
  return localStorage.getItem(TOKEN_KEY) || ''
}
export function getUser() {
  try {
    return JSON.parse(localStorage.getItem(USER_KEY) || 'null')
  } catch {
    return null
  }
}
export function setSession(token, user) {
  localStorage.setItem(TOKEN_KEY, token)
  localStorage.setItem(USER_KEY, JSON.stringify(user))
}
export function clearSession() {
  localStorage.removeItem(TOKEN_KEY)
  localStorage.removeItem(USER_KEY)
}

async function request(path, { method = 'GET', body, isForm = false } = {}) {
  const headers = {}
  const token = getToken()
  if (token) headers.Authorization = `Bearer ${token}`
  if (!isForm && body !== undefined) headers['Content-Type'] = 'application/json'

  const res = await fetch(path, {
    method,
    headers,
    body: isForm ? body : body !== undefined ? JSON.stringify(body) : undefined,
  })
  if (res.status === 401) {
    clearSession()
    window.dispatchEvent(new Event('lifecare-logout'))
  }
  const text = await res.text()
  const data = text ? JSON.parse(text) : null
  if (!res.ok) {
    throw new Error(data?.detail || `Request failed (${res.status})`)
  }
  return data
}

export const api = {
  health: () => request('/api/health'),
  signup: (d) => request('/api/auth/signup', { method: 'POST', body: d }),
  login: (d) => request('/api/auth/login', { method: 'POST', body: d }),
  me: () => request('/api/auth/me'),
  getProfile: () => request('/api/profile'),
  updateProfile: (d) => request('/api/profile', { method: 'PUT', body: d }),
  ask: (d) => request('/api/assistant/ask', { method: 'POST', body: d }),
  history: () => request('/api/assistant/history'),
  voiceTranscribe: (blob, language) => {
    const form = new FormData()
    form.append('audio', blob, 'recording.webm')
    form.append('language', language)
    return request('/api/voice/transcribe', { method: 'POST', body: form, isForm: true })
  },
  voiceSpeak: async (text, language) => {
    const headers = { 'Content-Type': 'application/json' }
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
    const res = await fetch('/api/voice/speak', {
      method: 'POST', headers, body: JSON.stringify({ text, language }),
    })
    if (!res.ok) {
      let message = 'Voice playback is unavailable right now.'
      try { message = (await res.json())?.detail || message } catch {}
      throw new Error(message)
    }
    return res.blob()
  },
  documents: () => request('/api/documents'),
  uploadDocument: (file) => {
    const form = new FormData()
    form.append('file', file)
    return request('/api/documents/upload', { method: 'POST', body: form, isForm: true })
  },
  loadSampleDocument: (id) => request(`/api/documents/sample/${id}`, { method: 'POST' }),
  samples: () => request('/api/documents/samples'),
  simplified: (id, lang) => request(`/api/documents/${id}/simplified?language=${lang}`),
  deleteDocument: (id) => request(`/api/documents/${id}`, { method: 'DELETE' }),
  createReportAccess: () => request('/api/report-access/create', { method: 'POST', body: { consent: true } }),
  revokeReportAccess: (token) => request('/api/report-access/revoke', { method: 'POST', body: { token } }),
  redeemReportAccess: (token) => request('/api/report-access/redeem', { method: 'POST', body: { token } }),
  reminders: () => request('/api/reminders'),
  createReminder: (d) => request('/api/reminders', { method: 'POST', body: d }),
  toggleReminder: (id) => request(`/api/reminders/${id}/toggle`, { method: 'POST' }),
  deleteReminder: (id) => request(`/api/reminders/${id}`, { method: 'DELETE' }),
  topics: (module, lang) => request(`/api/content/topics?module=${module}&language=${lang}`),
  mythfacts: (lang) => request(`/api/content/mythfacts?language=${lang}`),
  glossary: (lang, q = '') => request(`/api/content/glossary?language=${lang}&q=${encodeURIComponent(q)}`),
  directory: (category = '', district = '') =>
    request(`/api/content/directory?category=${category}&district=${district}`),
  dashboard: () => request('/api/dashboard/summary'),
  rewards: () => request('/api/rewards'),
  earnReward: (actionKey) => request(`/api/rewards/${actionKey}`, { method: 'POST' }),
}
