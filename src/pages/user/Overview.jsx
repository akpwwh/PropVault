import { Link } from 'react-router-dom'
import { Building2, FileText, ShieldQuestion, FilePlus2, Plus, Upload, ScanText, Share2, ArrowRight } from 'lucide-react'
import { useData } from '../../context/DataContext'
import { useAuth } from '../../context/AuthContext'
import StatCard from '../../components/common/StatCard'
import { getChecklist, completeness } from '../../utils/checklist'
import { timeAgo } from '../../utils/format'

export default function Overview() {
  const { user } = useAuth()
  const { properties, documents, activity, loading } = useData()
  if (loading) return <p className="text-sm text-taupe">Loading your records…</p>

  const pending = documents.filter((d) => d.status !== 'Verified').length
  const missing = properties.reduce((n, p) => n + getChecklist(p, documents).filter((i) => i.state === 'Missing').length, 0)
  const recent = [...properties].sort((a, b) => new Date(b.lastAccessed) - new Date(a.lastAccessed)).slice(0, 3)
  const quick = [
    { to: '/app/properties', label: 'Add property', icon: Plus },
    { to: '/app/documents', label: 'Upload document', icon: Upload },
    { to: '/app/analysis', label: 'Analyse a document', icon: ScanText },
    { to: '/app/sharing', label: 'Share securely', icon: Share2 },
  ]

  return (
    <div className="mx-auto max-w-6xl">
      <h1 className="text-4xl font-semibold">Welcome back, {user.name.split(' ')[0]}</h1>
      <p className="mt-1 text-espresso">Here is the current state of your property records.</p>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={Building2} label="Total properties" value={properties.length} />
        <StatCard icon={FileText} label="Uploaded documents" value={documents.length} />
        <StatCard icon={ShieldQuestion} label="Pending verification" value={pending} tone="ochre" hint="Pending or unverified" />
        <StatCard icon={FilePlus2} label="Missing documents" value={missing} tone="clay" hint="Across all properties" />
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-3">
        <section className="card lg:col-span-2">
          <div className="flex items-center justify-between border-b border-beige px-5 py-4">
            <h2 className="text-2xl font-semibold">Recently accessed properties</h2>
            <Link to="/app/properties" className="flex items-center gap-1 text-sm text-espresso hover:text-chocolate">All <ArrowRight size={14} /></Link>
          </div>
          {recent.length === 0 ? <p className="p-5 text-sm text-taupe">No properties yet. Add one to get started.</p> : (
            <ul className="divide-y divide-beige">
              {recent.map((p) => {
                const pct = completeness(getChecklist(p, documents))
                return (
                  <li key={p.id} className="flex items-center justify-between gap-4 px-5 py-4">
                    <div className="min-w-0">
                      <Link to={`/app/properties/${p.id}`} className="block truncate font-medium hover:underline">{p.name}</Link>
                      <p className="text-xs text-taupe">{p.type} · {p.location} · {timeAgo(p.lastAccessed)}</p>
                    </div>
                    <div className="w-32 shrink-0">
                      <div className="flex justify-between text-xs text-espresso"><span>Complete</span><span>{pct}%</span></div>
                      <div className="mt-1 h-1.5 bg-beige"><div className="h-full bg-sage" style={{ width: `${pct}%` }} /></div>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </section>

        <section className="card">
          <h2 className="border-b border-beige px-5 py-4 text-2xl font-semibold">Quick actions</h2>
          <div className="divide-y divide-beige">
            {quick.map(({ to, label, icon: Icon }) => (
              <Link key={label} to={to} className="flex items-center gap-3 px-5 py-3.5 text-sm text-espresso hover:bg-cream"><Icon size={16} className="text-sage" />{label}</Link>
            ))}
          </div>
        </section>
      </div>

      <section className="card mt-8">
        <div className="flex items-center justify-between border-b border-beige px-5 py-4">
          <h2 className="text-2xl font-semibold">Recent activity</h2>
          <Link to="/app/activity" className="flex items-center gap-1 text-sm text-espresso hover:text-chocolate">View all <ArrowRight size={14} /></Link>
        </div>
        <ul className="divide-y divide-beige">
          {activity.slice(0, 6).map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
              <span><span className="font-medium">{a.action}</span> <span className="text-espresso">· {a.target}</span></span>
              <span className="shrink-0 text-xs text-taupe">{timeAgo(a.timestamp)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}
