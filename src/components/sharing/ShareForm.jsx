import { useState } from 'react'
import { Eye, Download, Lock, Link2 } from 'lucide-react'
import Field from '../common/Field'
import StatusBadge from '../common/StatusBadge'

const PERMS = [
  { v: 'View only', icon: Eye, text: 'Recipient can view documents but not save them.' },
  { v: 'Download', icon: Download, text: 'Recipient can view and download copies.' },
  { v: 'Restricted access', icon: Lock, text: 'View only, with the recipient asked to confirm their email first.' },
]
const dayOffset = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10)

export default function ShareForm({ properties, documents, onCreate }) {
  const [propertyId, setPropertyId] = useState(properties[0]?.id || '')
  const [sel, setSel] = useState([]); const [name, setName] = useState(''); const [email, setEmail] = useState('')
  const [perm, setPerm] = useState('View only'); const [expiry, setExpiry] = useState(dayOffset(7)); const [err, setErr] = useState({})
  const docs = documents.filter((d) => d.propertyId === propertyId)
  const toggle = (id) => setSel((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]))

  const submit = (e) => {
    e.preventDefault(); const x = {}
    if (!propertyId) x.property = 'Choose a property.'
    if (!sel.length) x.docs = 'Select at least one document.'
    if (!name.trim()) x.name = 'Recipient name is required.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) x.email = 'Enter a valid email address.'
    if (!expiry || new Date(expiry) <= new Date(dayOffset(0))) x.expiry = 'Choose a date after today.'
    setErr(x); if (Object.keys(x).length) return
    const p = properties.find((q) => q.id === propertyId)
    onCreate({ propertyId, propertyName: p.name, documentIds: sel, docNames: docs.filter((d) => sel.includes(d.id)).map((d) => d.name), recipientName: name.trim(), recipientEmail: email.trim(), permission: perm, expiresAt: new Date(`${expiry}T23:59:59`).toISOString() })
    setSel([]); setName(''); setEmail(''); setPerm('View only'); setExpiry(dayOffset(7))
  }
  return (
    <form onSubmit={submit} noValidate className="card p-5">
      <div className="grid gap-5 md:grid-cols-2">
        <Field label="Property" error={err.property} htmlFor="sh-prop"><select id="sh-prop" className="input" value={propertyId} onChange={(e) => { setPropertyId(e.target.value); setSel([]) }}>{properties.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select></Field>
        <div><p className="label">Documents to share</p>
          {docs.length === 0 ? <p className="text-sm text-taupe">This property has no documents yet.</p> : <ul className="max-h-40 divide-y divide-beige overflow-y-auto border border-beige bg-paper">{docs.map((d) => (
            <li key={d.id}><label className="flex cursor-pointer items-center gap-3 px-3 py-2 text-sm hover:bg-cream"><input type="checkbox" className="accent-espresso" checked={sel.includes(d.id)} onChange={() => toggle(d.id)} /><span className="flex-1 truncate">{d.name}</span><StatusBadge status={d.status} /></label></li>))}</ul>}
          {err.docs && <p className="mt-1 text-xs text-clay">{err.docs}</p>}</div>
        <Field label="Recipient name" error={err.name} htmlFor="sh-name"><input id="sh-name" className="input" value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label="Recipient email" error={err.email} htmlFor="sh-email"><input id="sh-email" type="email" className="input" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
        <Field label="Access expires on" error={err.expiry} htmlFor="sh-exp"><input id="sh-exp" type="date" min={dayOffset(1)} className="input" value={expiry} onChange={(e) => setExpiry(e.target.value)} /></Field>
      </div>
      <fieldset className="mt-5"><legend className="label">Permission</legend>
        <div className="grid gap-3 md:grid-cols-3">{PERMS.map(({ v, icon: Icon, text }) => (
          <label key={v} className={`flex cursor-pointer items-start gap-3 border p-3 text-sm ${perm === v ? 'border-espresso bg-cream' : 'border-beige hover:bg-cream/60'}`}>
            <input type="radio" name="perm" className="mt-1 accent-espresso" checked={perm === v} onChange={() => setPerm(v)} />
            <span><span className="flex items-center gap-1.5 font-medium"><Icon size={14} />{v}</span><span className="text-xs text-espresso">{text}</span></span></label>))}</div></fieldset>
      <div className="mt-6 flex justify-end"><button className="btn-primary" disabled={!properties.length}><Link2 size={16} />Generate share link</button></div>
    </form>
  )
}
