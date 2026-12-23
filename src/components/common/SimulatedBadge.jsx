import { FlaskConical } from 'lucide-react'
export default function SimulatedBadge({ label = 'Simulated' }) {
  return (
    <span className="inline-flex items-center gap-1 border border-ochre/50 bg-ochre-soft px-2 py-0.5 text-[11px] font-medium uppercase tracking-wider text-espresso">
      <FlaskConical size={11} /> {label}
    </span>
  )
}
