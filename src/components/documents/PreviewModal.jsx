import { useEffect, useState } from 'react'
import { Download, AlertCircle } from 'lucide-react'
import Modal from '../common/Modal'
import StatusBadge from '../common/StatusBadge'
import { API_BASE, authHeaders, getAuthToken } from '../../services/api'
import { extOf } from '../../utils/files'
import { formatDateTime, formatSize } from '../../utils/format'

export default function PreviewModal({ doc, property, onClose }) {
  const [url, setUrl] = useState(null)
  const [textContent, setTextContent] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const ext = extOf(doc.fileName)
  const tokenParam = encodeURIComponent(getAuthToken())
  const downloadUrl = `${API_BASE}/documents/${doc.id}/download?token=${tokenParam}`

  useEffect(() => {
    let objectUrl = null
    let cancelled = false
    setLoading(true)
    setError('')
    setTextContent(null)
    setUrl(null)

    fetch(`${API_BASE}/documents/${doc.id}/download`, { headers: authHeaders() })
      .then(async (res) => {
        if (!res.ok) throw new Error('Original file is not stored on the server.')
        if (['txt', 'csv', 'json', 'md'].includes(ext)) {
          const txt = await res.text()
          if (!cancelled) setTextContent(txt)
        } else {
          const blob = await res.blob()
          objectUrl = URL.createObjectURL(blob)
          if (!cancelled) setUrl(objectUrl)
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Could not load file preview.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
      if (objectUrl) URL.revokeObjectURL(objectUrl)
    }
  }, [doc.id, downloadUrl, ext])

  const meta = [
    ['File name', doc.fileName],
    ['Category', doc.category],
    ['Property', property?.name],
    ['Type', ext.toUpperCase()],
    ['Size', formatSize(doc.size)],
    ['Uploaded', formatDateTime(doc.uploadedAt)],
    ['Uploaded by', doc.uploadedBy],
    ['Last verified', formatDateTime(doc.verifiedAt)],
  ]

  return (
    <Modal
      title={doc.name}
      onClose={onClose}
      size="lg"
      footer={
        <a href={downloadUrl} download={doc.fileName || doc.name} className="btn-outline">
          <Download size={15} />Download
        </a>
      }
    >
      <div className="grid gap-6 md:grid-cols-5">
        <div className="flex min-h-[320px] items-center justify-center bg-cream p-4 md:col-span-3">
          {loading ? (
            <p className="text-sm text-espresso">Loading file preview…</p>
          ) : error ? (
            <div className="flex flex-col items-center gap-2 text-center text-sm text-clay">
              <AlertCircle size={24} />
              <p>{error}</p>
            </div>
          ) : textContent !== null ? (
            <pre className="max-h-[420px] w-full overflow-auto whitespace-pre-wrap border border-beige bg-paper p-4 font-mono text-xs text-espresso">
              {textContent}
            </pre>
          ) : url && ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? (
            <img src={url} alt={doc.name} className="max-h-[420px] max-w-full" />
          ) : url && ext === 'pdf' ? (
            <iframe src={url} title={doc.name} className="h-[420px] w-full bg-paper" />
          ) : (
            <div className="text-center text-sm text-espresso">
              Preview is not available for {ext.toUpperCase()} files. Use Download to open it.
            </div>
          )}
        </div>
        <div className="md:col-span-2">
          <div className="mb-4 flex items-center gap-2">
            <StatusBadge status={doc.status || (doc.verified ? 'Verified' : 'Unverified')} />
          </div>
          <dl className="divide-y divide-beige text-sm">
            {meta.map(([k, v]) => (
              <div key={k} className="flex justify-between gap-4 py-2">
                <dt className="text-taupe">{k}</dt>
                <dd className="text-right">{v || '—'}</dd>
              </div>
            ))}
          </dl>
          {doc.hash && (
            <div className="mt-4">
              <p className="label">SHA-256</p>
              <p className="break-all font-mono text-[11px] text-espresso">{doc.hash}</p>
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}
