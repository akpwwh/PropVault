import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Plus, Search, Pencil, Trash2, Building2, MapPin } from 'lucide-react'
import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import EmptyState from '../../components/common/EmptyState'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import PropertyForm from '../../components/properties/PropertyForm'
import { PROPERTY_TYPES } from '../../data/checklists'
import { getChecklist, completeness } from '../../utils/checklist'

export default function PropertiesPage() {
  const { properties, documents, addProperty, updateProperty, deleteProperty, loading } = useData()
  const [q, setQ] = useState(''); const [type, setType] = useState('')
  const [form, setForm] = useState(null) // null | 'new' | property
  const [del, setDel] = useState(null)
  if (loading) return null
  const list = properties.filter((p) => (!type || p.type === type) && `${p.name} ${p.location} ${p.owner} ${p.registrationNo}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="My Properties" subtitle="Each property has its own documents, checklist and sharing history." action={<button className="btn-primary" onClick={() => setForm('new')}><Plus size={16} />Add property</button>} />
      <div className="mb-6 flex flex-wrap gap-3">
        <div className="relative min-w-[220px] flex-1"><Search size={15} className="absolute left-3 top-3 text-taupe" /><input className="input pl-9" placeholder="Search by name, location or registration no." value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search properties" /></div>
        <select className="input w-auto" value={type} onChange={(e) => setType(e.target.value)} aria-label="Filter by type"><option value="">All types</option>{PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
      </div>
      {list.length === 0 ? (
        <div className="card"><EmptyState icon={Building2} title={properties.length ? 'No matching properties' : 'No properties yet'} text={properties.length ? 'Try a different search or filter.' : 'Add your first property to start organising its documents.'}
          action={!properties.length && <button className="btn-primary" onClick={() => setForm('new')}><Plus size={16} />Add property</button>} /></div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const pct = completeness(getChecklist(p, documents)); const n = documents.filter((d) => d.propertyId === p.id).length
            return (
              <div key={p.id} className="card flex flex-col p-5">
                <p className="text-xs uppercase tracking-wider text-sage">{p.type}</p>
                <Link to={`/app/properties/${p.id}`} className="mt-1 font-serif text-2xl font-semibold hover:underline">{p.name}</Link>
                <p className="mt-1 flex items-center gap-1 text-sm text-espresso"><MapPin size={13} />{p.location}</p>
                <p className="mt-3 text-xs text-taupe">Reg. {p.registrationNo} · {n} document{n !== 1 && 's'}</p>
                <div className="mt-4"><div className="flex justify-between text-xs text-espresso"><span>Document completeness</span><span>{pct}%</span></div><div className="mt-1 h-1.5 bg-beige"><div className="h-full bg-sage" style={{ width: `${pct}%` }} /></div></div>
                <div className="mt-5 flex items-center justify-between border-t border-beige pt-4">
                  <Link to={`/app/properties/${p.id}`} className="text-sm font-medium text-espresso underline underline-offset-2">View details</Link>
                  <div className="flex gap-1"><button className="p-1.5 text-espresso hover:bg-beige/60" onClick={() => setForm(p)} aria-label={`Edit ${p.name}`}><Pencil size={16} /></button>
                    <button className="p-1.5 text-clay hover:bg-clay-soft" onClick={() => setDel(p)} aria-label={`Delete ${p.name}`}><Trash2 size={16} /></button></div>
                </div>
              </div>)
          })}
        </div>
      )}
      {form && <PropertyForm property={form === 'new' ? null : form} onSave={(f) => (form === 'new' ? addProperty(f) : updateProperty(form.id, f))} onClose={() => setForm(null)} />}
      {del && <ConfirmDialog danger title="Delete property" confirmLabel="Delete" message={`Delete "${del.name}" and its ${documents.filter((d) => d.propertyId === del.id).length} document(s)? Related share links are removed too. This cannot be undone.`} onConfirm={() => deleteProperty(del.id)} onClose={() => setDel(null)} />}
    </div>
  )
}
