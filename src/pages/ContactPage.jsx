import { ContactSection } from '../components/Contact.jsx'
import { useMeta } from '../lib/meta.js'

export default function ContactPage() {
  useMeta('Contact', 'Start your project with Singing Cloud Project: send a message, write on Instagram or Telegram, or email.')
  return <div className="pt-16"><ContactSection title="Let’s make something unforgettable." headingLevel={1} /></div>
}
