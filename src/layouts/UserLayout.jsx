import { useState } from 'react'
import { Outlet, useNavigate } from 'react-router-dom'
import { Menu, LogOut } from 'lucide-react'
import Sidebar from '../components/layout/Sidebar'
import { useAuth } from '../context/AuthContext'
import { DataProvider } from '../context/DataContext'

export default function UserLayout() {
  const [open, setOpen] = useState(false)
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  return (
    <DataProvider>
      <div className="min-h-screen bg-ivory">
        <Sidebar open={open} onClose={() => setOpen(false)} />
        <div className="lg:pl-64">
          <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-beige bg-ivory px-5 lg:px-10">
            <button className="lg:hidden" onClick={() => setOpen(true)} aria-label="Open menu"><Menu size={20} /></button>
            <span className="hidden text-xs uppercase tracking-wider text-taupe lg:block">Prototype · simulated data</span>
            <div className="flex items-center gap-4">
              <div className="text-right text-sm leading-tight"><p className="font-medium">{user.name}</p><p className="text-xs text-taupe">{user.email}</p></div>
              <button className="btn-outline px-3 py-2" onClick={() => { logout(); navigate('/') }} aria-label="Sign out"><LogOut size={15} /></button>
            </div>
          </header>
          <main className="px-5 py-8 lg:px-10"><Outlet /></main>
        </div>
      </div>
    </DataProvider>
  )
}
