import { Link } from 'react-router-dom'
import { KeyRound } from 'lucide-react'

export default function Logo({ to = '/', light = false }) {
  return (
    <Link to={to} className="inline-flex items-center gap-2.5">
      <span className={`flex h-8 w-8 items-center justify-center border ${light ? 'border-beige text-ivory' : 'border-espresso text-espresso'}`}>
        <KeyRound size={16} strokeWidth={1.75} />
      </span>
      <span className={`font-serif text-2xl font-semibold tracking-tight ${light ? 'text-ivory' : 'text-chocolate'}`}>PropVault</span>
    </Link>
  )
}
