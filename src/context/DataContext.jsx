import { createContext, useContext, useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { dataService } from '../services/dataService'
import { useAuth } from './AuthContext'
import { uid } from '../utils/id'
import { removeFile } from '../utils/files'

const DataContext = createContext(null)
const EMPTY = { properties: [], documents: [], activity: [], analyses: [], verifications: [], shares: [] }

export function DataProvider({ children }) {
  const { user } = useAuth()
  const [data, setData] = useState(EMPTY)
  const [loading, setLoading] = useState(true)
  const ref = useRef(EMPTY)

  useEffect(() => { dataService.loadAll().then((d) => { ref.current = { ...EMPTY, ...d }; setData(ref.current); setLoading(false) }) }, [])

  // apply(): compute next state from the ref (not inside a setState updater) so StrictMode can't double-log.
  const apply = useCallback((fn, log) => {
    let next = fn(ref.current)
    if (log) next = { ...next, activity: [{ id: uid('a'), userId: user?.id, user: user?.name, action: log[0], target: log[1], status: log[2] || 'Success', timestamp: new Date().toISOString() }, ...next.activity] }
    ref.current = next; setData(next); dataService.saveAll(next)
  }, [user])

  const actions = useMemo(() => ({
    addProperty(f) {
      const p = { ...f, id: uid('p'), ownerId: user?.id, lastAccessed: new Date().toISOString() }
      apply((d) => ({ ...d, properties: [p, ...d.properties] }), ['Added property', p.name]); return p
    },
    updateProperty(id, f) { apply((d) => ({ ...d, properties: d.properties.map((p) => (p.id === id ? { ...p, ...f } : p)) }), ['Edited property', f.name]) },
    deleteProperty(id) {
      const prop = ref.current.properties.find((p) => p.id === id)
      ref.current.documents.filter((x) => x.propertyId === id).forEach((x) => removeFile(x.id))
      apply((d) => ({ ...d, properties: d.properties.filter((p) => p.id !== id), documents: d.documents.filter((x) => x.propertyId !== id), shares: d.shares.filter((s) => s.propertyId !== id) }), ['Deleted property', prop?.name])
    },
    touchProperty(id) {
      const prop = ref.current.properties.find((p) => p.id === id)
      if (prop) apply((d) => ({ ...d, properties: d.properties.map((p) => (p.id === id ? { ...p, lastAccessed: new Date().toISOString() } : p)) }), ['Viewed property', prop.name])
    },
    addDocuments(docs) {
      apply((d) => ({ ...d, documents: [...docs, ...d.documents], activity: [...docs.map((x) => ({ id: uid('a'), userId: user?.id, user: user?.name, action: 'Uploaded document', target: x.name, status: 'Success', timestamp: x.uploadedAt })), ...d.activity] }))
    },
    updateDocument(id, patch) { apply((d) => ({ ...d, documents: d.documents.map((x) => (x.id === id ? { ...x, ...patch } : x)) })) },
    deleteDocument(id) {
      const doc = ref.current.documents.find((x) => x.id === id); removeFile(id)
      apply((d) => ({ ...d, documents: d.documents.filter((x) => x.id !== id) }), ['Deleted document', doc?.name])
    },
    addAnalysis(a) { apply((d) => ({ ...d, analyses: [a, ...d.analyses] }), ['Ran AI analysis (simulated)', a.docName]) },
    addVerification(v, patch) {
      apply((d) => ({ ...d, verifications: [v, ...d.verifications], documents: d.documents.map((x) => (x.id === v.docId ? { ...x, ...patch } : x)) }),
        ['Verified integrity', v.docName, v.result === 'Mismatch' ? 'Failed' : 'Success'])
    },
    addShare(s) { apply((d) => ({ ...d, shares: [s, ...d.shares] }), ['Shared documents', `${s.docNames.length} document(s) with ${s.recipientName}`]) },
    revokeShare(id) {
      const s = ref.current.shares.find((x) => x.id === id)
      apply((d) => ({ ...d, shares: d.shares.map((x) => (x.id === id ? { ...x, revoked: true } : x)) }), ['Revoked access', s?.recipientName])
    },
    async resetData() { const d = await dataService.reset(); ref.current = d; setData(d) },
  }), [apply, user])

  return <DataContext.Provider value={{ ...data, loading, ...actions }}>{children}</DataContext.Provider>
}
export const useData = () => useContext(DataContext)
