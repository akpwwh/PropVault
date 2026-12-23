import { useLocation } from 'react-router-dom'
import { USER_NAV } from '../../components/layout/Sidebar'
const PHASE = { settings: 8 }

// Temporary notice. Each page is replaced in the phase listed.
export default function PhasePending() {
  const seg = useLocation().pathname.split('/')[2]
  const item = USER_NAV.find((n) => n.to.endsWith(seg))
  return (
    <div className="mx-auto max-w-xl py-20 text-center">
      <h1 className="text-4xl font-semibold">{item?.label ?? 'Page'}</h1>
      <p className="mt-3 text-espresso">This page is built in Phase {PHASE[seg] ?? '—'} of the plan. The data it needs is already available from the shared data layer.</p>
    </div>
  )
}
