const MAP = {
  Verified: 'bg-sage-soft border-sage/50', Match: 'bg-sage-soft border-sage/50', Active: 'bg-sage-soft border-sage/50', Success: 'bg-sage-soft border-sage/50',
  Pending: 'bg-ochre-soft border-ochre/50', 'Baseline recorded': 'bg-ochre-soft border-ochre/50',
  Unverified: 'bg-cream border-beige', Expired: 'bg-cream border-beige', Unavailable: 'bg-cream border-beige',
  Missing: 'bg-clay-soft border-clay/40 text-clay', Mismatch: 'bg-clay-soft border-clay/40 text-clay', Revoked: 'bg-clay-soft border-clay/40 text-clay', Failed: 'bg-clay-soft border-clay/40 text-clay',
}
export default function StatusBadge({ status }) {
  return <span className={`inline-block whitespace-nowrap border px-2 py-0.5 text-xs font-medium text-espresso ${MAP[status] || 'bg-cream border-beige'}`}>{status}</span>
}
