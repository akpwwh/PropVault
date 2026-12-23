import { useState } from 'react'
import { Copy, Check } from 'lucide-react'
export default function CopyButton({ text, label = 'Copy' }) {
  const [done, setDone] = useState(false)
  const copy = async () => { try { await navigator.clipboard.writeText(text); setDone(true); setTimeout(() => setDone(false), 1500) } catch { /* ignore */ } }
  return <button type="button" onClick={copy} className="btn-outline px-3 py-1.5 text-xs">{done ? <Check size={13} /> : <Copy size={13} />}{done ? 'Copied' : label}</button>
}
