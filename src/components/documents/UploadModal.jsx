import { useRef, useState } from 'react'
import { UploadCloud, X, FileText } from 'lucide-react'
import Modal from '../common/Modal'
import Field from '../common/Field'
import { DOCUMENT_CATEGORIES } from '../../data/checklists'
import { validateFile } from '../../utils/files'
import { formatSize } from '../../utils/format'
import { API_BASE, authHeaders } from '../../services/api'

export default function UploadModal({ properties, defaultPropertyId = '', defaultCategory = 'Sale Deed', onUpload, onClose }) {
  const [propertyId, setPropertyId] = useState(defaultPropertyId || properties[0]?.id || '')
  const [category, setCategory] = useState(defaultCategory)
  const [files, setFiles] = useState([])
  const [errors, setErrors] = useState([])
  const [drag, setDrag] = useState(false)
  const [progress, setProgress] = useState(null)
  const input = useRef()

  const add = (list) => {
    const errs = []; const ok = []
    ;[...list].forEach((f) => { const e = validateFile(f); e ? errs.push(e) : ok.push(f) })
    setErrors(errs); setFiles((p) => [...p, ...ok])
  }
  const submit = async () => {
    if (!propertyId) return setErrors(['Choose a property first.'])
    if (!files.length) return setErrors(['Add at least one file.'])
    setProgress(10)
    const docs = []
    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i]
        const form = new FormData()
        form.append('file', file)
        form.append('propertyId', propertyId)
        form.append('name', file.name.replace(/\.[^.]+$/, ''))
        form.append('category', category)
        const res = await fetch(`${API_BASE}/documents/upload`, { method: 'POST', headers: authHeaders(), body: form })
        if (!res.ok) throw new Error(`Failed to upload ${file.name}`)
        const doc = await res.json()
        docs.push({ ...doc, status: doc.verified ? 'Verified' : 'Unverified', uploadedBy: 'You' })
        setProgress(Math.round(((i + 1) / files.length) * 100))
      }
      onUpload(docs); onClose()
    } catch (err) {
      setErrors([err.message || 'Upload failed'])
      setProgress(null)
    }
  }
  const busy = progress !== null
  return (
    <Modal title="Upload documents" onClose={busy ? () => {} : onClose}
      footer={<><button className="btn-outline" onClick={onClose} disabled={busy}>Cancel</button><button className="btn-primary" onClick={submit} disabled={busy}>{busy ? `Uploading ${progress}%` : `Upload${files.length ? ` (${files.length})` : ''}`}</button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Property" htmlFor="up-prop"><select id="up-prop" className="input" value={propertyId} onChange={(e) => setPropertyId(e.target.value)}>{properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <Field label="Category" htmlFor="up-cat"><select id="up-cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)}>{DOCUMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></Field>
      </div>
      <div onDragOver={(e) => { e.preventDefault(); setDrag(true) }} onDragLeave={() => setDrag(false)} onDrop={(e) => { e.preventDefault(); setDrag(false); add(e.dataTransfer.files) }}
        onClick={() => input.current.click()} role="button" tabIndex={0} onKeyDown={(e) => e.key === 'Enter' && input.current.click()}
        className={`mt-5 flex cursor-pointer flex-col items-center border border-dashed px-6 py-10 text-center transition-colors ${drag ? 'border-espresso bg-cream' : 'border-taupe bg-ivory hover:bg-cream'}`}>
        <UploadCloud size={28} strokeWidth={1.4} className="text-sage" />
        <p className="mt-3 text-sm font-medium">Drag files here, or click to browse</p>
        <p className="text-xs text-taupe">PDF, DOC, DOCX, JPG, PNG · up to 10 MB each</p>
        <input ref={input} type="file" multiple hidden accept=".pdf,.doc,.docx,.jpg,.jpeg,.png" onChange={(e) => { add(e.target.files); e.target.value = '' }} />
      </div>
      {errors.length > 0 && <ul className="mt-3 space-y-1 border border-clay/40 bg-clay-soft p-3 text-xs text-clay">{errors.map((e) => <li key={e}>{e}</li>)}</ul>}
      {files.length > 0 && <ul className="mt-4 divide-y divide-beige border border-beige">{files.map((f, i) => (
        <li key={i} className="flex items-center justify-between gap-3 px-3 py-2 text-sm"><span className="flex min-w-0 items-center gap-2"><FileText size={15} className="text-sage" /><span className="truncate">{f.name}</span><span className="shrink-0 text-xs text-taupe">{formatSize(f.size)}</span></span>
          {!busy && <button onClick={() => setFiles(files.filter((_, j) => j !== i))} aria-label={`Remove ${f.name}`}><X size={15} /></button>}</li>))}</ul>}
      <p className="mt-4 text-xs text-taupe">Files are uploaded to the FastAPI backend and a SHA-256 hash is computed and stored in SQLite.</p>
    </Modal>
  )
}
