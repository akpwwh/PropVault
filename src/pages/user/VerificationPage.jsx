import { useRef, useState } from 'react'
import { ShieldCheck, Loader2, FileCheck2 } from 'lucide-react'
import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import Field from '../../components/common/Field'
import StatusBadge from '../../components/common/StatusBadge'
import SimulatedBadge from '../../components/common/SimulatedBadge'
import CopyButton from '../../components/common/CopyButton'
import EmptyState from '../../components/common/EmptyState'
import { verificationService } from '../../services/verificationService'
import { uid } from '../../utils/id'
import { formatDateTime } from '../../utils/format'

export default function VerificationPage() {
  const { properties, documents, verifications, addVerification, loading } = useData()
  const [docId, setDocId] = useState(''); const [busy, setBusy] = useState(false); const [result, setResult] = useState(null); const [error, setError] = useState('')
  const fileRef = useRef()
  if (loading) return null
  const doc = documents.find((d) => d.id === docId)
  const propName = (id) => properties.find((p) => p.id === id)?.name ?? ''

  const run = async (file = null) => {
    if (!doc) return
    setBusy(true); setError(''); setResult(null)
    try {
      const r = await verificationService.verify(doc, file)
      const ok = r.result === 'Match' || r.result === 'Baseline recorded'
      const patch = ok ? { status: 'Verified', verifiedAt: r.timestamp, hash: r.computedHash, hashBasis: r.simulated ? 'simulated' : 'file' } : r.result === 'Mismatch' ? { status: 'Unverified' } : {}
      addVerification({ id: uid('v'), docId: doc.id, docName: doc.name, propertyId: doc.propertyId, ...r }, patch)
      setResult(r)
    } catch (e) { setError(e.message) } finally { setBusy(false) }
  }
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Document Verification" subtitle="Compute a SHA-256 fingerprint and compare it with the one on record. A different file, even by one byte, gives a different hash." />
      <div className="card p-5">
        <div className="grid items-end gap-4 md:grid-cols-3">
          <div className="md:col-span-2"><Field label="Document" htmlFor="v-doc"><select id="v-doc" className="input" value={docId} onChange={(e) => { setDocId(e.target.value); setResult(null) }}><option value="">Select a document</option>
            {properties.map((p) => <optgroup key={p.id} label={p.name}>{documents.filter((d) => d.propertyId === p.id).map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</optgroup>)}</select></Field></div>
          <button className="btn-primary" disabled={!doc || busy} onClick={() => run()}>{busy ? <Loader2 size={16} className="animate-spin" /> : <ShieldCheck size={16} />}{busy ? 'Verifying…' : 'Verify'}</button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-3 border-t border-beige pt-4 text-sm">
          <button className="btn-outline" disabled={!doc || busy} onClick={() => fileRef.current.click()}><FileCheck2 size={15} />Compare with a file</button>
          <input ref={fileRef} type="file" hidden onChange={(e) => { const f = e.target.files[0]; e.target.value = ''; if (f) run(f) }} />
          <span className="text-xs text-taupe">Pick a copy from your device to check it against the stored hash. The file is read locally and never uploaded.</span>
        </div>
        {error && <p className="mt-4 border border-clay/40 bg-clay-soft p-3 text-sm text-clay">{error}</p>}
      </div>

      {result && (
        <div className="card mt-6 p-5">
          <div className="flex flex-wrap items-center gap-3"><h2 className="text-2xl font-semibold">Result</h2><StatusBadge status={result.result} />{result.simulated && <SimulatedBadge label="Simulated" />}</div>
          <p className="mt-1 text-xs text-taupe">{doc.name} · checked {formatDateTime(result.timestamp)} · basis: {result.mode}</p>
          {result.computedHash && <div className="mt-4"><div className="flex items-center justify-between"><p className="label mb-0">Computed SHA-256</p><CopyButton text={result.computedHash} /></div><p className="mt-1 break-all border border-beige bg-cream p-3 font-mono text-xs">{result.computedHash}</p></div>}
          {result.storedHash && result.storedHash !== result.computedHash && <div className="mt-3"><p className="label">Stored SHA-256</p><p className="break-all border border-beige bg-cream p-3 font-mono text-xs">{result.storedHash}</p></div>}
          {result.note && <p className="mt-3 text-sm text-espresso">{result.note}</p>}
          <p className="mt-3 text-xs text-taupe">This check runs in your browser as a demonstration. It does not prove the document is genuine, only that it matches the recorded fingerprint.</p>
        </div>)}

      <section className="card mt-8"><h2 className="border-b border-beige px-5 py-4 text-2xl font-semibold">Verification history</h2>
        {verifications.length === 0 ? <EmptyState icon={ShieldCheck} title="No verifications yet" text="Verify a document to record its first entry." /> : (
          <div className="overflow-x-auto"><table className="w-full text-sm"><thead className="border-b border-beige bg-cream text-left text-xs uppercase tracking-wider text-espresso"><tr><th className="px-4 py-3">Document</th><th className="px-4 py-3">Hash (SHA-256)</th><th className="px-4 py-3">Basis</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Result</th></tr></thead>
            <tbody className="divide-y divide-beige">{verifications.map((v) => (
              <tr key={v.id} className="hover:bg-cream/60"><td className="px-4 py-3"><p className="font-medium">{v.docName}</p><p className="text-xs text-taupe">{propName(v.propertyId)}</p></td>
                <td className="px-4 py-3 font-mono text-xs text-espresso">{v.computedHash ? `${v.computedHash.slice(0, 16)}…${v.computedHash.slice(-6)}` : '—'}</td>
                <td className="px-4 py-3 text-espresso">{v.mode}{v.simulated && ' (simulated)'}</td><td className="whitespace-nowrap px-4 py-3 text-taupe">{formatDateTime(v.timestamp)}</td><td className="px-4 py-3"><StatusBadge status={v.result} /></td></tr>))}</tbody></table></div>)}
      </section>
    </div>
  )
}
