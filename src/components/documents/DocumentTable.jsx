import { Eye, Download, Trash2, FileText, FileImage } from 'lucide-react'
import StatusBadge from '../common/StatusBadge'
import { formatDate, formatSize } from '../../utils/format'
import { extOf } from '../../utils/files'

export default function DocumentTable({ docs, properties, onPreview, onDownload, onDelete, compact }) {
  const propName = (id) => properties.find((p) => p.id === id)?.name ?? '—'
  return (
    <div className="overflow-x-auto"><table className="w-full text-sm">
      <thead className="border-b border-beige bg-cream text-left text-xs uppercase tracking-wider text-espresso"><tr>
        <th className="px-4 py-3">Document</th>{!compact && <th className="px-4 py-3">Property</th>}<th className="px-4 py-3">Category</th>
        <th className="px-4 py-3">Size</th><th className="px-4 py-3">Uploaded</th><th className="px-4 py-3">Status</th><th className="px-4 py-3 text-right">Actions</th></tr></thead>
      <tbody className="divide-y divide-beige">{docs.map((d) => {
        const Icon = ['jpg', 'jpeg', 'png'].includes(extOf(d.fileName)) ? FileImage : FileText
        return (<tr key={d.id} className="hover:bg-cream/60">
          <td className="px-4 py-3"><div className="flex items-center gap-3"><Icon size={18} strokeWidth={1.5} className="shrink-0 text-sage" />
            <div className="min-w-0"><p className="truncate font-medium">{d.name}</p><p className="truncate text-xs text-taupe">{d.fileName}</p></div></div></td>
          {!compact && <td className="px-4 py-3 text-espresso">{propName(d.propertyId)}</td>}
          <td className="px-4 py-3 text-espresso">{d.category}</td><td className="whitespace-nowrap px-4 py-3 text-espresso">{formatSize(d.size)}</td>
          <td className="whitespace-nowrap px-4 py-3 text-espresso">{formatDate(d.uploadedAt)}</td><td className="px-4 py-3"><StatusBadge status={d.status} /></td>
          <td className="px-4 py-3"><div className="flex justify-end gap-1">
            <button className="p-1.5 text-espresso hover:bg-beige/60" onClick={() => onPreview(d)} aria-label={`Preview ${d.name}`}><Eye size={16} /></button>
            <button className="p-1.5 text-espresso hover:bg-beige/60" onClick={() => onDownload(d)} aria-label={`Download ${d.name}`}><Download size={16} /></button>
            <button className="p-1.5 text-clay hover:bg-clay-soft" onClick={() => onDelete(d)} aria-label={`Delete ${d.name}`}><Trash2 size={16} /></button></div></td></tr>)
      })}</tbody></table></div>
  )
}
