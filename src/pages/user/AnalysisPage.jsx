import { useEffect, useRef, useState } from 'react'
import { Play, Loader2, Check, History, ScanText } from 'lucide-react'
import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import Field from '../../components/common/Field'
import EmptyState from '../../components/common/EmptyState'
import SimulatedBadge from '../../components/common/SimulatedBadge'
import AnalysisResult from '../../components/analysis/AnalysisResult'
import ChecklistPanel from '../../components/properties/ChecklistPanel'
import { API_BASE, authHeaders } from '../../services/api'
import { formatDateTime } from '../../utils/format'
import useDocumentActions from '../../hooks/useDocumentActions'

const STEPS = ['Reading document from server', 'Running OCR / text extraction', 'Detecting document category', 'Extracting key fields']

export default function AnalysisPage() {
  const { properties, documents, analyses, addAnalysis, loading } = useData()
  const da = useDocumentActions()
  const [tab, setTab] = useState('analyse')
  const [propertyId, setPropertyId] = useState(''); const [docId, setDocId] = useState('')
  const [step, setStep] = useState(-1); const [current, setCurrent] = useState(null)
  const [clProp, setClProp] = useState('')
  const [error, setError] = useState('')
  const timer = useRef()
  useEffect(() => () => clearTimeout(timer.current), [])
  if (loading) return null

  const pid = propertyId || properties[0]?.id || ''
  const docs = documents.filter((d) => d.propertyId === pid)
  const property = properties.find((p) => p.id === pid)
  const running = step >= 0
  const doc = docs.find((d) => d.id === docId) || null

  const start = async () => {
    if (!doc || !property) return
    setCurrent(null); setError(''); setStep(1)
    try {
      const res = await fetch(`${API_BASE}/documents/${doc.id}/analyze`, { method: 'POST', headers: authHeaders() })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        throw new Error(d.detail || 'Analysis failed')
      }
      const data = await res.json()
      const formatted = {
        id: data.id,
        docId: data.docId,
        docName: data.docName,
        propertyId: property.id,
        propertyName: property.name,
        createdAt: data.analyzedAt,
        result: {
          summary: data.summary,
          detectedCategory: data.category,
          confidence: data.confidence,
          ocrEngine: data.ocrEngine,
          extractedText: data.extractedText,
          fields: (data.keyFields || []).reduce((acc, f) => ({ ...acc, [f.label]: f.value }), {}),
          inconsistencies: [],
        },
      }
      addAnalysis(formatted)
      setCurrent(formatted)
    } catch (err) {
      setError(err.message || 'Analysis failed')
    } finally {
      setStep(-1)
    }
  }
  const clp = properties.find((p) => p.id === (clProp || properties[0]?.id))
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="AI Analysis" subtitle="Review extracted details and gaps for a document, or check what each property still needs." />
      <div className="mb-6 flex border-b border-beige">{[['analyse', 'Analyse a document'], ['checklist', 'Document checklist'], ['history', 'Analysis history']].map(([k, l]) => (
        <button key={k} onClick={() => setTab(k)} className={`-mb-px border-b-2 px-4 py-2.5 text-sm font-medium ${tab === k ? 'border-espresso text-chocolate' : 'border-transparent text-taupe hover:text-espresso'}`}>{l}</button>))}</div>

      {tab === 'analyse' && (
        <>
          <div className="card p-5">
            <div className="mb-4 flex items-center gap-3"><span className="border border-sage/40 bg-sage-soft px-2 py-0.5 text-xs font-medium text-sage">Real OCR + Rule-Based Analysis</span><span className="text-xs text-taupe">Extracts text via PyMuPDF / Tesseract OCR and classifies document category.</span></div>
            {error && <p className="mb-3 text-xs text-clay">{error}</p>}
            {properties.length === 0 ? <p className="text-sm text-espresso">Add a property and a document first.</p> : (
              <div className="grid items-end gap-4 md:grid-cols-3">
                <Field label="Property" htmlFor="an-prop"><select id="an-prop" className="input" value={pid} disabled={running} onChange={(e) => { setPropertyId(e.target.value); setDocId('') }}>{properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
                <Field label="Document" htmlFor="an-doc"><select id="an-doc" className="input" value={docId} disabled={running} onChange={(e) => setDocId(e.target.value)}><option value="">{docs.length ? 'Select a document' : 'No documents for this property'}</option>{docs.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}</select></Field>
                <button className="btn-primary" disabled={!doc || running} onClick={start}>{running ? <Loader2 size={16} className="animate-spin" /> : <Play size={16} />}{running ? 'Analysing…' : 'Start analysis'}</button>
              </div>)}
            {running && (
              <div className="mt-6 border-t border-beige pt-5"><div className="h-1.5 bg-beige"><div className="h-full bg-sage transition-all duration-500" style={{ width: `${((step + 1) / STEPS.length) * 100}%` }} /></div>
                <ul className="mt-4 space-y-2 text-sm">{STEPS.map((s, i) => <li key={s} className={`flex items-center gap-2 ${i > step ? 'text-taupe' : 'text-chocolate'}`}>{i < step ? <Check size={15} className="text-sage" /> : i === step ? <Loader2 size={15} className="animate-spin" /> : <span className="w-[15px]" />}{s}</li>)}</ul></div>)}
          </div>
          <div className="mt-6">{current ? <AnalysisResult analysis={current} /> : !running && <div className="card"><EmptyState icon={ScanText} title="No analysis yet" text="Choose a property and document, then start the analysis." /></div>}</div>
        </>)}

      {tab === 'checklist' && (properties.length === 0 ? <div className="card"><EmptyState title="No properties" text="Add a property to see its checklist." /></div> : (
        <>
          <div className="mb-5 max-w-sm"><Field label="Property" htmlFor="cl-prop"><select id="cl-prop" className="input" value={clp?.id} onChange={(e) => setClProp(e.target.value)}>{properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field></div>
          {clp && <ChecklistPanel property={clp} documents={documents} onUpload={(p, c) => da.openUpload(p, c)} />}
          {da.modals}
        </>))}

      {tab === 'history' && (
        <div className="card">{analyses.length === 0 ? <EmptyState icon={History} title="No analyses yet" text="Completed analyses are listed here." /> : (
          <ul className="divide-y divide-beige">{analyses.map((a) => (
            <li key={a.id} className="flex flex-wrap items-center justify-between gap-3 px-5 py-4"><div><p className="font-medium">{a.docName}</p><p className="text-xs text-taupe">{a.propertyName} · {formatDateTime(a.createdAt)} · {a.result.inconsistencies.length} flag(s)</p></div>
              <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => { setCurrent(a); setTab('analyse') }}>View report</button></li>))}</ul>)}</div>)}
    </div>
  )
}
