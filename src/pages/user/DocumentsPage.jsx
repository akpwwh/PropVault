import { useState } from 'react'
import { Upload, Search, FileText } from 'lucide-react'
import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import DocumentTable from '../../components/documents/DocumentTable'
import useDocumentActions from '../../hooks/useDocumentActions'
import { DOCUMENT_CATEGORIES } from '../../data/checklists'

export default function DocumentsPage() {
  const { properties, documents, loading } = useData()
  const da = useDocumentActions()
  const [q, setQ] = useState(''); const [prop, setProp] = useState(''); const [cat, setCat] = useState(''); const [status, setStatus] = useState('')
  if (loading) return null
  const list = documents.filter((d) => (!prop || d.propertyId === prop) && (!cat || d.category === cat) && (!status || d.status === status) && `${d.name} ${d.fileName}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Documents" subtitle="Upload, search and manage documents across all of your properties." action={<button className="btn-primary" disabled={!properties.length} onClick={() => da.openUpload()}><Upload size={16} />Upload documents</button>} />
      <div className="card">
        <div className="flex flex-wrap gap-3 border-b border-beige p-4">
          <div className="relative min-w-[200px] flex-1"><Search size={15} className="absolute left-3 top-3 text-taupe" /><input className="input pl-9" placeholder="Search documents" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search documents" /></div>
          <select className="input w-auto" value={prop} onChange={(e) => setProp(e.target.value)} aria-label="Filter by property"><option value="">All properties</option>{properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select>
          <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Filter by category"><option value="">All categories</option>{DOCUMENT_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
          <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option>Verified</option><option>Pending</option><option>Unverified</option></select>
        </div>
        {list.length === 0 ? <EmptyState icon={FileText} title={documents.length ? 'No matching documents' : 'No documents yet'} text={properties.length ? 'Upload a document or adjust your filters.' : 'Add a property first, then upload its documents.'} /> :
          <DocumentTable docs={list} properties={properties} onPreview={da.onPreview} onDownload={da.onDownload} onDelete={da.onDelete} />}
      </div>
      <p className="mt-3 text-xs text-taupe">{list.length} of {documents.length} documents shown</p>
      {da.modals}
    </div>
  )
}
