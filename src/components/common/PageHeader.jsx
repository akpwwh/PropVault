export default function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div><h1 className="text-4xl font-semibold">{title}</h1>{subtitle && <p className="mt-1 max-w-2xl text-espresso">{subtitle}</p>}</div>
      {action}
    </div>
  )
}
