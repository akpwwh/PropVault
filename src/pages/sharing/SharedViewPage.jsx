import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Download, Lock, AlertCircle, FileText, ShieldCheck } from 'lucide-react'
import Logo from '../../components/common/Logo'
import StatusBadge from '../../components/common/StatusBadge'
import { API_BASE, apiFetch } from '../../services/api'
import { formatDate, formatSize } from '../../utils/format'
import { extOf } from '../../utils/files'

export default function SharedViewPage() {
  const { token } = useParams()
  const [bundle, setBundle] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)
  const [emailInput, setEmailInput] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [emailError, setEmailError] = useState('')
  const [selectedDoc, setSelectedDoc] = useState(null)

  useEffect(() => {
    setLoading(true)
    apiFetch(`/shares/${token}`)
      .then((data) => {
        setBundle(data)
        if (data.permission !== 'Restricted access') setUnlocked(true)
        if (data.documents?.length) setSelectedDoc(data.documents[0])
      })
      .catch((err) => setError(err.message || 'Share link is invalid or expired.'))
      .finally(() => setLoading(false))
  }, [token])

  const verifyEmail = async (e) => {
    e.preventDefault()
    setEmailError('')
    try {
      await apiFetch(`/shares/${token}/verify-email`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: emailInput }),
      })
      setUnlocked(true)
    } catch (err) {
      setEmailError(err.message || 'Email does not match the intended recipient.')
    }
  }

  const emailQuery = bundle?.requiresEmailVerification ? `?email=${encodeURIComponent(emailInput)}` : ''

  return (
    <div className="min-h-screen bg-ivory px-4 py-10">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8 flex items-center justify-between">
          <Logo />
          <span className="flex items-center gap-1.5 text-xs text-sage"><ShieldCheck size={15} />Secure Share</span>
        </div>

        {loading && <div className="card p-8 text-center text-sm text-espresso">Loading shared documents…</div>}

        {!loading && error && (
          <div className="card flex items-start gap-3 border-clay/40 bg-clay-soft p-6 text-clay">
            <AlertCircle size={20} className="mt-0.5 shrink-0" />
            <div>
              <h1 className="text-lg font-semibold">Access Unavailable</h1>
              <p className="mt-1 text-sm">{error}</p>
            </div>
          </div>
        )}

        {!loading && bundle && !unlocked && (
          <form onSubmit={verifyEmail} className="card mx-auto max-w-md p-6">
            <div className="flex items-center gap-2 text-espresso">
              <Lock size={18} />
              <h1 className="text-xl font-semibold">Restricted Access</h1>
            </div>
            <p className="mt-2 text-sm text-espresso">
              Enter your recipient email address to view documents shared for <strong>{bundle.propertyName}</strong>.
            </p>
            <input
              type="email"
              className="input mt-4"
              placeholder="recipient@example.com"
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              required
            />
            {emailError && <p className="mt-2 text-xs text-clay">{emailError}</p>}
            <button className="btn-primary mt-4 w-full">Verify &amp; View Documents</button>
          </form>
        )}

        {!loading && bundle && unlocked && (
          <div className="space-y-6">
            <div className="card p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h1 className="text-2xl font-semibold">{bundle.propertyName}</h1>
                  <p className="mt-1 text-sm text-espresso">
                    Shared with {bundle.recipientName} · Permission: <strong>{bundle.permission}</strong> · Expires {formatDate(bundle.expiresAt)}
                  </p>
                </div>
                <StatusBadge status="Active" />
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="card divide-y divide-beige md:col-span-1">
                <div className="px-4 py-3 text-xs font-semibold uppercase tracking-wider text-taupe">
                  Shared Documents ({bundle.documents.length})
                </div>
                {bundle.documents.map((d) => (
                  <button
                    key={d.id}
                    onClick={() => setSelectedDoc(d)}
                    className={`flex w-full items-start gap-3 px-4 py-3 text-left text-sm transition-colors ${selectedDoc?.id === d.id ? 'bg-cream font-medium' : 'hover:bg-cream/60'}`}
                  >
                    <FileText size={16} className="mt-0.5 shrink-0 text-sage" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate">{d.name}</p>
                      <p className="text-xs text-taupe">{d.category} · {formatSize(d.size)}</p>
                    </div>
                  </button>
                ))}
              </div>

              <div className="card p-5 md:col-span-2">
                {selectedDoc ? (
                  <>
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-beige pb-3">
                      <div>
                        <h2 className="text-lg font-semibold">{selectedDoc.name}</h2>
                        <p className="text-xs text-taupe">{selectedDoc.fileName}</p>
                      </div>
                      {bundle.permission === 'Download' && (
                        <a
                          href={`${API_BASE}/shares/${token}/documents/${selectedDoc.id}?download=1`}
                          className="btn-outline px-3 py-1.5 text-xs"
                        >
                          <Download size={14} />Download
                        </a>
                      )}
                    </div>
                    {['jpg', 'jpeg', 'png', 'webp'].includes(extOf(selectedDoc.fileName)) ? (
                      <div onContextMenu={(e) => bundle.permission !== 'Download' && e.preventDefault()}>
                        <img
                          src={`${API_BASE}/shares/${token}/documents/${selectedDoc.id}${emailQuery}`}
                          alt={selectedDoc.name}
                          className="mx-auto max-h-[480px] max-w-full border border-beige"
                        />
                      </div>
                    ) : extOf(selectedDoc.fileName) === 'pdf' ? (
                      <iframe
                        src={`${API_BASE}/shares/${token}/documents/${selectedDoc.id}${emailQuery}${bundle.permission !== 'Download' ? '#toolbar=0&navpanes=0' : ''}`}
                        title={selectedDoc.name}
                        className="h-[480px] w-full border border-beige bg-paper"
                      />
                    ) : (
                      <iframe
                        src={`${API_BASE}/shares/${token}/documents/${selectedDoc.id}${emailQuery}`}
                        title={selectedDoc.name}
                        className="h-[360px] w-full border border-beige bg-paper p-2"
                      />
                    )}
                  </>
                ) : (
                  <p className="text-sm text-taupe">Select a document to preview.</p>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
