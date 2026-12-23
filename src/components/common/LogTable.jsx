import { useMemo, useState } from 'react'
import { Search, ScrollText } from 'lucide-react'
import StatusBadge from './StatusBadge'
import EmptyState from './EmptyState'
import { formatDateTime } from '../../utils/format'

// Shared by the user Activity History page and the admin Audit Logs page.
export default function LogTable({ rows, showUser = false }) {
  const [q, setQ] = useState(''); const [action, setAction] = useState(''); const [status, setStatus] = useState('')
  const actions = useMemo(() => [...new Set(rows.map((r) => r.action))].sort(), [rows])
  const filtered = rows.filter((r) => (!action || r.action === action) && (!status || r.status === status) &&
    `${r.user} ${r.action} ${r.target}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <div className="card">
      <div className="flex flex-wrap gap-3 border-b border-beige p-4">
        <div className="relative min-w-[200px] flex-1"><Search size={15} className="absolute left-3 top-3 text-taupe" />
          <input className="input pl-9" placeholder="Search activity" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search activity" /></div>
        <select className="input w-auto" value={action} onChange={(e) => setAction(e.target.value)} aria-label="Filter by action"><option value="">All actions</option>{actions.map((a) => <option key={a}>{a}</option>)}</select>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filter by status"><option value="">All statuses</option><option>Success</option><option>Failed</option></select>
      </div>
      {filtered.length === 0 ? <EmptyState icon={ScrollText} title="No matching records" text="Try a different search or clear the filters." /> : (
        <div className="overflow-x-auto"><table className="w-full text-sm">
          <thead className="border-b border-beige bg-cream text-left text-xs uppercase tracking-wider text-espresso"><tr>
            {showUser && <th className="px-4 py-3">User</th>}<th className="px-4 py-3">Action</th><th className="px-4 py-3">Document / property</th><th className="px-4 py-3">Time</th><th className="px-4 py-3">Status</th></tr></thead>
          <tbody className="divide-y divide-beige">{filtered.map((r) => (
            <tr key={r.id} className="hover:bg-cream/60">{showUser && <td className="px-4 py-3">{r.user}</td>}<td className="px-4 py-3 font-medium">{r.action}</td>
              <td className="px-4 py-3 text-espresso">{r.target}</td><td className="whitespace-nowrap px-4 py-3 text-taupe">{formatDateTime(r.timestamp)}</td><td className="px-4 py-3"><StatusBadge status={r.status} /></td></tr>))}</tbody>
        </table></div>)}
    </div>
  )
}
