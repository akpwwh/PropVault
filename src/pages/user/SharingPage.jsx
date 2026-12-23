import { useState } from 'react'
import { Share2, Ban, ExternalLink } from 'lucide-react'
import { useData } from '../../context/DataContext'
import PageHeader from '../../components/common/PageHeader'
import Modal from '../../components/common/Modal'
import ConfirmDialog from '../../components/common/ConfirmDialog'
import StatusBadge from '../../components/common/StatusBadge'
import SimulatedBadge from '../../components/common/SimulatedBadge'
import CopyButton from '../../components/common/CopyButton'
import EmptyState from '../../components/common/EmptyState'
import ShareForm from '../../components/sharing/ShareForm'
import { shareStatus } from '../../utils/shares'
import { token, uid } from '../../utils/id'
import { formatDate } from '../../utils/format'

export default function SharingPage() {
  const { properties, documents, shares, addShare, revokeShare, loading } = useData()
  const [created, setCreated] = useState(null); const [revoke, setRevoke] = useState(null)
  if (loading) return null
  const create = (s) => {
    const t = token()
    const share = {
      ...s,
      docIds: s.documentIds,
      id: uid('s'),
      createdAt: new Date().toISOString(),
      revoked: false,
      token: t,
      link: `${window.location.origin}/share/${t}`,
    }
    addShare(share)
    setCreated(share)
  }
  return (
    <div className="mx-auto max-w-6xl">
      <PageHeader title="Secure Sharing" subtitle="Share selected documents with a permission level and an expiry date. You can revoke access at any time." />
      <div className="mb-4 flex items-center gap-3 border border-sage/40 bg-sage-soft p-3 text-sm"><span className="border border-sage/40 bg-paper px-2 py-0.5 text-xs font-medium text-sage">Active sharing</span><span>Share links are stored in SQLite and enforced by the backend (permission, expiry, and revocation).</span></div>
      {properties.length === 0 ? <div className="card"><EmptyState title="No properties" text="Add a property and documents before sharing." /></div> : <ShareForm properties={properties} documents={documents} onCreate={create} />}
      <section className="card mt-8">
        <h2 className="border-b border-beige px-5 py-4 text-2xl font-semibold">Previously shared</h2>
        {shares.filter((s) => s && s.id && s.recipientName).length === 0 ? (
          <EmptyState icon={Share2} title="Nothing shared yet" text="Shared documents and their access status will be listed here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="border-b border-beige bg-cream text-left text-xs uppercase tracking-wider text-espresso">
                <tr>
                  <th className="px-4 py-3">Recipient</th>
                  <th className="px-4 py-3">Documents</th>
                  <th className="px-4 py-3">Permission</th>
                  <th className="px-4 py-3">Expires</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige">
                {shares
                  .filter((s) => s && s.id && s.recipientName)
                  .map((s) => {
                    const st = shareStatus(s)
                    const shareLink = s.link || `${window.location.origin}/share/${s.token}`
                    return (
                      <tr key={s.id} className="align-top hover:bg-cream/60">
                        <td className="px-4 py-3">
                          <p className="font-medium">{s.recipientName}</p>
                          <p className="text-xs text-taupe">{s.recipientEmail}</p>
                        </td>
                        <td className="px-4 py-3 text-espresso">
                          <p>{s.propertyName}</p>
                          <p className="text-xs text-taupe">{(s.docNames || []).join(', ')}</p>
                        </td>
                        <td className="px-4 py-3 text-espresso">{s.permission}</td>
                        <td className="whitespace-nowrap px-4 py-3 text-espresso">{formatDate(s.expiresAt)}</td>
                        <td className="px-4 py-3"><StatusBadge status={st} /></td>
                        <td className="px-4 py-3">
                          <div className="flex justify-end gap-2">
                            {st === 'Active' ? (
                              <>
                                <CopyButton text={shareLink} label="Copy link" />
                                <button className="btn-danger px-3 py-1.5 text-xs" onClick={() => setRevoke(s)}>
                                  <Ban size={13} />Revoke
                                </button>
                              </>
                            ) : (
                              <span className="text-xs text-taupe">Access disabled</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    )
                  })}
              </tbody>
            </table>
          </div>
        )}
      </section>
      {created && <Modal title="Share link created" onClose={() => setCreated(null)} size="sm" footer={<button className="btn-primary" onClick={() => setCreated(null)}>Done</button>}>
        <span className="border border-sage/40 bg-sage-soft px-2 py-0.5 text-xs font-medium text-sage">Active link</span><p className="mt-3 text-sm text-espresso">Shared with {created.recipientName} · {created.permission} · expires {formatDate(created.expiresAt)}.</p>
        <p className="mt-4 break-all border border-beige bg-cream p-3 font-mono text-xs">{created.link}</p>
        <div className="mt-3 flex items-center gap-2">
          <CopyButton text={created.link} label="Copy link" />
          <a href={created.link} target="_blank" rel="noreferrer" className="btn-outline px-3 py-1.5 text-xs"><ExternalLink size={13} />Open link</a>
        </div></Modal>}
      {revoke && <ConfirmDialog danger title="Revoke access" confirmLabel="Revoke" message={`Revoke ${revoke.recipientName}'s access to ${revoke.docNames.length} document(s)? The link will stop working.`} onConfirm={() => revokeShare(revoke.id)} onClose={() => setRevoke(null)} />}
    </div>
  )
}
