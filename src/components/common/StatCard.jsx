export default function StatCard({ icon: Icon, label, value, hint, tone = 'sage' }) {
  const color = tone === 'clay' ? 'text-clay' : tone === 'ochre' ? 'text-ochre' : 'text-sage'
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wider text-espresso">{label}</p>
        <Icon size={18} strokeWidth={1.5} className={color} />
      </div>
      <p className="mt-3 font-serif text-4xl font-semibold">{value}</p>
      {hint && <p className="mt-1 text-xs text-taupe">{hint}</p>}
    </div>
  )
}
