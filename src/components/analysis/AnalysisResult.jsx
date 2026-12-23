import { ScanText, Tag, ListChecks, FileText } from 'lucide-react'
import { formatDateTime } from '../../utils/format'

function Block({ icon: Icon, title, children }) {
  return (
    <section className="card">
      <h3 className="flex items-center gap-2 border-b border-beige px-5 py-3.5 text-xl font-semibold">
        <Icon size={17} className="text-sage" strokeWidth={1.6} />
        {title}
      </h3>
      <div className="p-5">{children}</div>
    </section>
  )
}

export default function AnalysisResult({ analysis }) {
  const r = analysis.result || {}
  const fields = Object.entries(r.fields || {})

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3 border border-sage/40 bg-sage-soft p-4 text-sm">
        <span className="border border-sage/40 bg-paper px-2 py-0.5 text-xs font-medium text-sage">
          Rule-Based Analysis
        </span>
        <p>
          Text extracted using <strong>{r.ocrEngine || 'Backend OCR'}</strong>. Category and fields are detected using rule-based matching (no external AI model).
        </p>
      </div>

      <p className="text-xs text-taupe">
        {analysis.docName} · {analysis.propertyName} · {formatDateTime(analysis.createdAt)}
      </p>

      <div className="grid gap-5 md:grid-cols-2">
        <Block icon={Tag} title="Detected Category">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-chocolate">{r.detectedCategory || 'Other'}</span>
            <span className="border border-beige bg-cream px-2.5 py-0.5 text-xs text-espresso">
              {r.confidence ?? 0}% confidence
            </span>
          </div>
          {r.summary && <p className="mt-3 text-sm text-espresso">{r.summary}</p>}
        </Block>

        <Block icon={ListChecks} title="Extracted Key Fields">
          {fields.length === 0 ? (
            <p className="text-sm text-taupe">No structured fields matched in the extracted text.</p>
          ) : (
            <dl className="divide-y divide-beige text-sm">
              {fields.map(([k, v]) => (
                <div key={k} className="flex justify-between gap-4 py-2">
                  <dt className="text-taupe">{k}</dt>
                  <dd className="text-right font-medium text-chocolate">{v}</dd>
                </div>
              ))}
            </dl>
          )}
        </Block>
      </div>

      <Block icon={FileText} title="Extracted Document Text">
        {r.extractedText ? (
          <pre className="max-h-72 overflow-y-auto whitespace-pre-wrap border border-beige bg-cream p-4 font-mono text-xs text-espresso">
            {r.extractedText}
          </pre>
        ) : (
          <p className="flex items-center gap-2 text-sm text-taupe">
            <ScanText size={16} /> No text could be extracted from this document.
          </p>
        )}
      </Block>
    </div>
  )
}
