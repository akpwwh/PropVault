import { NavLink } from 'react-router-dom'
import { LayoutDashboard, Building2, FileText, ScanText, Fingerprint, Share2, History, Settings, X } from 'lucide-react'
import Logo from '../common/Logo'

export const USER_NAV = [
  { to: '/app', label: 'Overview', icon: LayoutDashboard, end: true },
  { to: '/app/properties', label: 'My Properties', icon: Building2 },
  { to: '/app/documents', label: 'Documents', icon: FileText },
  { to: '/app/analysis', label: 'AI Analysis', icon: ScanText },
  { to: '/app/verification', label: 'Document Verification', icon: Fingerprint },
  { to: '/app/sharing', label: 'Secure Sharing', icon: Share2 },
  { to: '/app/activity', label: 'Activity History', icon: History },
  { to: '/app/settings', label: 'Settings', icon: Settings },
]

export default function Sidebar({ items = USER_NAV, home = '/app', open, onClose }) {
  return (
    <>
      {open && <div className="fixed inset-0 z-30 bg-chocolate/40 lg:hidden" onClick={onClose} />}
      <aside className={`fixed inset-y-0 left-0 z-40 w-64 border-r border-beige bg-cream transition-transform lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}>
        <div className="flex h-16 items-center justify-between border-b border-beige px-5">
          <Logo to={home} />
          <button className="lg:hidden" onClick={onClose} aria-label="Close menu"><X size={18} /></button>
        </div>
        <nav className="space-y-0.5 p-3">
          {items.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} onClick={onClose}
              className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 text-sm transition-colors ${isActive ? 'bg-espresso text-ivory' : 'text-espresso hover:bg-beige/60'}`}>
              <Icon size={17} strokeWidth={1.6} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  )
}
