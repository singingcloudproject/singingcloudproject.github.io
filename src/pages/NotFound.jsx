import { Link } from 'react-router-dom'
import { useMeta } from '../lib/meta.js'
import { SERVICES } from '../data/services.js'

export default function NotFound() {
  useMeta('Page not found')
  return (
    <section className="flex min-h-[80svh] items-center pt-20">
      <div className="wrap text-center">
        <img src="/media/ui/cloud-2.webp" alt="" className="companion-bob mx-auto w-48" />
        <h1 className="display mt-6 text-5xl">This cloud drifted away.</h1>
        <p className="mt-4 text-mute">The page you’re looking for isn’t here. Try one of these instead:</p>
        <nav aria-label="Popular pages" className="mt-8 flex flex-wrap justify-center gap-2">
          <Link to="/" className="btn btn-primary">Back to the start</Link>
          {SERVICES.map((s) => <Link key={s.id} to={`/services/${s.slug}`} className="btn">{s.name}</Link>)}
          <Link to="/contact" className="btn">Contact</Link>
        </nav>
      </div>
    </section>
  )
}
