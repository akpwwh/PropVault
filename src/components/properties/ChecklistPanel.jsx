import { CheckCircle2, Clock, CircleDashed, XCircle, Upload } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import { getChecklist, completeness } from '../../utils/checklist'

const ICON = { Verified: [CheckCircle2, 'text-sage'], Pending: [Clock, 'text-ochre'], Unverified: [CircleDashed, 'text-taupe'], Missing: [XCircle, 'text-clay'] }

export default function ChecklistPanel({ property, documents, onUpload }) {
  const items = getChecklist(property, documents)
  const pct = completeness(items)
  const count = (s) => items.filter((i) => i.state === s).length
  return (
    <div className="card">
      <div className="border-b border-beige p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <div><h3 className="text-2xl font-semibold">{property.name}</h3><p className="text-xs text-taupe">Checklist for: {property.type}</p></div>
          <p className="font-serif text-4xl font-semibold">{pct}%<span className="ml-1 text-sm font-sans font-normal text-taupe">complete</span></p>
        </div>
        <div className="mt-3 h-2 bg-beige"><div className="h-full bg-sage" style={{ width: `${pct}%` }} /></div>
        <p className="mt-3 text-xs text-espresso">{count('Verified')} verified · {count('Pending')} pending review · {count('Unverified')} unverified · {count('Missing')} missing</p>
      </div>
      <ul className="divide-y divide-beige">
        {items.map(({ category, doc, state }) => {
          const [Icon, color] = ICON[state]
          return (
            <li key={category} className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5">
              <div className="flex items-center gap-3"><Icon size={18} className={color} strokeWidth={1.6} />
                <div><p className="text-sm font-medium">{category}</p><p className="text-xs text-taupe">{doc ? doc.name : 'Not uploaded'}</p></div></div>
              <div className="flex items-center gap-3"><StatusBadge status={state} />
                {state === 'Missing' && onUpload && <button className="btn-outline px-3 py-1.5 text-xs" onClick={() => onUpload(property.id, category)}><Upload size={13} />Upload</button>}</div>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
