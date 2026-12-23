import { API_BASE, authHeaders } from './api'

export const verificationService = {
  async verify(doc, file = null) {
    const form = new FormData()
    if (file) form.append('file', file)
    const res = await fetch(`${API_BASE}/documents/${doc.id}/verify`, {
      method: 'POST',
      headers: authHeaders(),
      body: form,
    })
    if (!res.ok) {
      let msg = `Verification failed (${res.status})`
      try {
        const d = await res.json()
        if (d?.detail) msg = d.detail
      } catch {}
      throw new Error(msg)
    }
    return res.json()
  },
}
