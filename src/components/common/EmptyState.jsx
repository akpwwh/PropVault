export default function EmptyState({ icon: Icon, title, text, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      {Icon && <Icon size={28} strokeWidth={1.4} className="text-taupe" />}
      <p className="mt-3 font-serif text-2xl font-semibold">{title}</p>
      {text && <p className="mt-1 max-w-sm text-sm text-espresso">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}
