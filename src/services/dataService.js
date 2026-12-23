import { apiFetch } from './api'

export const dataService = {
  async loadAll() {
    return apiFetch('/data')
  },
  async saveAll(data) {
    return apiFetch('/data', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    })
  },
  async reset() {
    const empty = { properties: [], documents: [], activity: [], analyses: [], verifications: [], shares: [] }
    await this.saveAll(empty)
    return empty
  },
}
