import { storage } from '../utils/storage'
import { apiFetch } from './api'

export const authService = {
  async login({ email, password, role }) {
    return apiFetch('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password, role }),
    })
  },
  async register({ name, email, password, role = 'user' }) {
    return apiFetch('/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email, password, role }),
    })
  },
  async requestReset(email) {
    return { ok: true, email }
  },
  getSession: () => storage.get('pv_session'),
  saveSession: (s) => storage.set('pv_session', s),
  clearSession: () => storage.remove('pv_session'),
}
