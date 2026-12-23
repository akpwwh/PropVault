import { storage } from '../utils/storage'

export const API_BASE = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api'

export function getAuthToken() {
  return storage.get('pv_session')?.access_token || ''
}

export function authHeaders(extra = {}) {
  const token = getAuthToken()
  return token ? { ...extra, Authorization: `Bearer ${token}` } : { ...extra }
}

export async function apiFetch(path, options = {}) {
  const isPublicShare = path.startsWith('/shares/')
  const headers = isPublicShare ? (options.headers || {}) : authHeaders(options.headers || {})
  const res = await fetch(`${API_BASE}${path}`, { ...options, headers })
  if (res.status === 401 && !isPublicShare && !path.startsWith('/auth/')) {
    storage.remove('pv_session')
  }
  if (!res.ok) {
    let msg = `Request failed (${res.status})`
    try {
      const data = await res.json()
      if (data?.detail) msg = data.detail
    } catch {}
    throw new Error(msg)
  }
  return res.json()
}
