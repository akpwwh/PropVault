import { Link } from 'react-router-dom'
import { FileSearch, ScanText, ListChecks, Fingerprint, Share2, ScrollText, Upload, Cpu, ShieldCheck, ArrowRight } from 'lucide-react'
import Logo from '../../components/common/Logo'
import SimulatedBadge from '../../components/common/SimulatedBadge'

const features = [
  { icon: FileSearch, title: 'Property profiles', text: 'Keep every property, its ownership details and registration data in one organised record.' },
  { icon: ScanText, title: 'Document analysis', text: 'Extract dates, parties and registration details, and flag possible inconsistencies for review.' },
  { icon: ListChecks, title: 'Missing document checklist', text: 'See which documents are still required, based on the type of property.' },
  { icon: Fingerprint, title: 'Integrity verification', text: 'Compute a SHA-256 fingerprint of each file to detect whether it has changed.' },
  { icon: Share2, title: 'Controlled sharing', text: 'Share chosen documents with set permissions and an expiry date, and revoke at any time.' },
  { icon: ScrollText, title: 'Activity records', text: 'Every upload, view and share is recorded in a readable audit trail.' },
]
const steps = [
  { icon: Upload, title: 'Upload', text: 'Add documents to a property and categorise them.' },
  { icon: Cpu, title: 'Analyse', text: 'Review extracted details and highlighted gaps.' },
  { icon: ShieldCheck, title: 'Verify', text: 'Record a SHA-256 hash to check integrity later.' },
  { icon: Share2, title: 'Share', text: 'Send time-limited access to authorised people.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-ivory">
      <header className="sticky top-0 z-20 border-b border-beige bg-ivory">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-espresso md:flex">
            <a href="#features" className="hover:text-chocolate">Features</a>
            <a href="#how" className="hover:text-chocolate">How it works</a>
            <a href="#security" className="hover:text-chocolate">Security</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link to="/login" className="btn-outline">Sign in</Link>
            <Link to="/login" className="btn-primary hidden sm:inline-flex">Get started</Link>
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-6xl px-6 py-24 md:py-32">
        <p className="mb-5 text-xs font-medium uppercase tracking-[0.2em] text-sage">Property document management</p>
        <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] md:text-7xl">Every property document, in order and accounted for.</h1>
        <p className="mt-8 max-w-xl text-lg leading-relaxed text-espresso">
          PropVault helps you organise property records, understand what each document contains, spot what is missing, and share files with the right people.
        </p>
        <div className="mt-10 flex flex-wrap gap-3">
          <Link to="/login" className="btn-primary px-6 py-3">Get started <ArrowRight size={16} /></Link>
          <a href="#how" className="btn-outline px-6 py-3">See how it works</a>
        </div>
        <p className="mt-6 text-xs text-taupe">College mini-project · Frontend prototype using simulated data</p>
      </section>

      <section id="features" className="border-y border-beige bg-cream">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <h2 className="text-4xl font-semibold">What it does</h2>
          <div className="mt-12 grid gap-px border border-beige bg-beige sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, text }) => (
              <div key={title} className="bg-paper p-7">
                <Icon size={22} strokeWidth={1.5} className="text-sage" />
                <h3 className="mt-5 text-2xl font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-espresso">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section id="how" className="mx-auto max-w-6xl px-6 py-20">
        <h2 className="text-4xl font-semibold">How it works</h2>
        <ol className="mt-12 grid gap-10 md:grid-cols-4">
          {steps.map(({ icon: Icon, title, text }, i) => (
            <li key={title}>
              <div className="flex items-center gap-3">
                <span className="font-serif text-3xl text-taupe">0{i + 1}</span>
                <span className="h-px flex-1 bg-beige" />
                <Icon size={18} className="text-sage" />
              </div>
              <h3 className="mt-4 text-2xl font-semibold">{title}</h3>
              <p className="mt-1 text-sm text-espresso">{text}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="security" className="bg-chocolate text-ivory">
        <div className="mx-auto grid max-w-6xl gap-12 px-6 py-20 md:grid-cols-2">
          <div>
            <h2 className="text-4xl font-semibold text-ivory">Document security overview</h2>
            <p className="mt-5 leading-relaxed text-beige">
              The finished system is designed around hash-based integrity checks, permission-controlled sharing with expiry, and a complete access log.
            </p>
          </div>
          <div className="space-y-5 text-sm">
            <div className="border border-espresso p-5">
              <p className="font-medium text-ivory">Planned for the full system</p>
              <p className="mt-1 text-beige">Server-side hashing, encrypted storage, authenticated share links and tamper-evident logs.</p>
            </div>
            <div className="flex items-start gap-3 border border-ochre/60 p-5">
              <SimulatedBadge />
              <p className="text-beige">This prototype runs entirely in your browser. Authentication, sharing links and AI analysis are simulated and provide no real security.</p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-beige">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-6 py-10 text-sm text-espresso md:flex-row md:items-center">
          <Logo />
          <p>AI-Assisted Property Document Analysis and Secure Sharing System · Mini-project</p>
        </div>
      </footer>
    </div>
  )
}
