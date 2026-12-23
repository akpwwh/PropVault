import { useEffect, useState } from 'react'
import { CheckCircle2, Save } from 'lucide-react'
import PageHeader from '../../components/common/PageHeader'
import Field from '../../components/common/Field'
import { useAuth } from '../../context/AuthContext'
import { apiFetch } from '../../services/api'

export default function SettingsPage() {
  const { user } = useAuth()
  const [form, setForm] = useState({
    displayName: user?.name || '',
    defaultPermission: 'View only',
    defaultExpiryDays: 7,
    autoVerifyOnUpload: true,
  })
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (!user?.id) return
    setLoading(true)
    apiFetch(`/settings/${user.id}`)
      .then((data) => {
        setForm({
          displayName: data.displayName || user.name || '',
          defaultPermission: data.defaultPermission || 'View only',
          defaultExpiryDays: data.defaultExpiryDays ?? 7,
          autoVerifyOnUpload: Boolean(data.autoVerifyOnUpload),
        })
      })
      .catch((err) => setError(err.message || 'Failed to load settings.'))
      .finally(() => setLoading(false))
  }, [user?.id, user?.name])

  const submit = async (e) => {
    e.preventDefault()
    if (!user?.id) return
    setSaving(true)
    setSaved(false)
    setError('')
    try {
      await apiFetch(`/settings/${user.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          displayName: form.displayName,
          defaultPermission: form.defaultPermission,
          defaultExpiryDays: Number(form.defaultExpiryDays) || 7,
          autoVerifyOnUpload: form.autoVerifyOnUpload,
        }),
      })
      setSaved(true)
    } catch (err) {
      setError(err.message || 'Failed to save settings.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="mx-auto max-w-3xl">
      <PageHeader title="Settings" subtitle="Manage your profile and default sharing/verification preferences." />
      {loading ? (
        <div className="card p-6 text-sm text-espresso">Loading settings…</div>
      ) : (
        <form onSubmit={submit} className="card space-y-5 p-6">
          {error && <p className="border border-clay/40 bg-clay-soft p-3 text-xs text-clay">{error}</p>}
          {saved && (
            <div className="flex items-center gap-2 border border-sage/40 bg-sage-soft p-3 text-sm text-sage">
              <CheckCircle2 size={16} /> Settings saved to SQLite.
            </div>
          )}

          <Field label="Display Name" htmlFor="set-name">
            <input
              id="set-name"
              className="input"
              value={form.displayName}
              onChange={(e) => setForm({ ...form, displayName: e.target.value })}
              required
            />
          </Field>

          <Field label="Email (read-only)" htmlFor="set-email">
            <input id="set-email" className="input bg-cream text-taupe" value={user?.email || ''} disabled />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Default Share Permission" htmlFor="set-perm">
              <select
                id="set-perm"
                className="input"
                value={form.defaultPermission}
                onChange={(e) => setForm({ ...form, defaultPermission: e.target.value })}
              >
                <option value="View only">View only</option>
                <option value="Download">Download</option>
                <option value="Restricted access">Restricted access</option>
              </select>
            </Field>

            <Field label="Default Share Expiry (days)" htmlFor="set-exp">
              <input
                id="set-exp"
                type="number"
                min={1}
                max={365}
                className="input"
                value={form.defaultExpiryDays}
                onChange={(e) => setForm({ ...form, defaultExpiryDays: e.target.value })}
              />
            </Field>
          </div>

          <label className="flex cursor-pointer items-center gap-3 text-sm text-espresso">
            <input
              type="checkbox"
              className="accent-espresso"
              checked={form.autoVerifyOnUpload}
              onChange={(e) => setForm({ ...form, autoVerifyOnUpload: e.target.checked })}
            />
            Automatically compute and store SHA-256 baseline hash on document upload
          </label>

          <div className="flex justify-end pt-2">
            <button className="btn-primary" disabled={saving}>
              <Save size={15} />
              {saving ? 'Saving…' : 'Save Settings'}
            </button>
          </div>
        </form>
      )}
    </div>
  )
}
