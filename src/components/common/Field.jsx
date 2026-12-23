export default function Field({ label, error, hint, children, htmlFor }) {
  return (
    <div>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {hint && !error && <p className="mt-1 text-xs text-taupe">{hint}</p>}
      {error && <p className="mt-1 text-xs text-clay">{error}</p>}
    </div>
  )
}
