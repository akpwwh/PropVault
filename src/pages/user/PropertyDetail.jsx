import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Pencil, Trash2, Upload, FileText } from 'lucide-react'
import { useData } from '../../context/DataContext'
import PropertyForm from '../../components/properties/PropertyForm'
import ChecklistPanel from '../../components/properties/ChecklistPanel'
import DocumentTable from '../../components/documents/DocumentTable'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import EmptyState from '../../components/common/EmptyState'
import useDocumentActions from '../../hooks/useDocumentActions'
import { formatDate } from '../../utils/format'

export default function PropertyDetail() {
  const { id } = useParams(); const nav = useNavigate()
  const { properties, documents, updateProperty, deleteProperty, touchProperty, loading } = useData()
  const [edit, setEdit] = useState(false); const [del, setDel] = useState(false)
  const da = useDocumentActions(); const logged = useRef(false)
  const property = properties.find((p) => p.id === id)
  useEffect(() => { if (property && !logged.current) { logged.current = true; touchProperty(id) } }, [property, id, touchProperty])
  if (loading) return null
  if (!property) return <div className="mx-auto max-w-xl py-20 text-center"><h1 className="text-4xl font-semibold">Property not found</h1><Link to="/app/properties" className="btn-outline mt-6">Back to properties</Link></div>
  const docs = documents.filter((d) => d.propertyId === id)
  const rows = [['Property type', property.type], ['Location', property.location], ['Owner(s)', property.owner], ['Registration no.', property.registrationNo], ['Registration date', formatDate(property.registrationDate)], ['Survey / plot no.', property.surveyNo]]
  return (
    <div className="mx-auto max-w-6xl">
      <Link to="/app/properties" className="mb-4 inline-flex items-center gap-1 text-sm text-espresso hover:text-chocolate"><ArrowLeft size={15} />All properties</Link>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div><p className="text-xs uppercase tracking-wider text-sage">{property.type}</p><h1 className="text-4xl font-semibold">{property.name}</h1></div>
        <div className="flex gap-2"><button className="btn-outline" onClick={() => setEdit(true)}><Pencil size={15} />Edit</button><button className="btn-danger" onClick={() => setDel(true)}><Trash2 size={15} />Delete</button></div>
      </div>
      <div className="grid gap-8 lg:grid-cols-5">
        <section className="card lg:col-span-2"><h2 className="border-b border-beige px-5 py-4 text-2xl font-semibold">Property details</h2>
          <dl className="divide-y divide-beige text-sm">{rows.map(([k, v]) => <div key={k} className="flex justify-between gap-4 px-5 py-3"><dt className="text-taupe">{k}</dt><dd className="text-right">{v}</dd></div>)}</dl></section>
        <div className="lg:col-span-3"><ChecklistPanel property={property} documents={documents} onUpload={(pid, cat) => da.openUpload(pid, cat)} /></div>
      </div>
      <section className="card mt-8">
        <div className="flex items-center justify-between border-b border-beige px-5 py-4"><h2 className="text-2xl font-semibold">Associated documents</h2><button className="btn-primary" onClick={() => da.openUpload(id)}><Upload size={15} />Upload</button></div>
        {docs.length === 0 ? <EmptyState icon={FileText} title="No documents yet" text="Upload the first document for this property." /> : <DocumentTable compact docs={docs} properties={properties} onPreview={da.onPreview} onDownload={da.onDownload} onDelete={da.onDelete} />}
      </section>
      {da.modals}
      {edit && <PropertyForm property={property} onSave={(f) => updateProperty(id, f)} onClose={() => setEdit(false)} />}
      {del && <ConfirmDialog danger title="Delete property" confirmLabel="Delete" message={`Delete "${property.name}" and its ${docs.length} document(s)? This cannot be undone.`} onConfirm={() => { deleteProperty(id); nav('/app/properties') }} onClose={() => setDel(false)} />}
    </div>
  )
}
