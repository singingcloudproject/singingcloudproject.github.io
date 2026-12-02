import { ContactSection } from '../components/Contact.jsx'
import { useMeta } from '../lib/meta.js'
import { useI18n } from '../i18n.jsx'

export default function ContactPage() {
  const { t } = useI18n()
  useMeta(t.contactPage.title, t.contactPage.desc)
  return <div className="pt-16"><ContactSection headingLevel={1} /></div>
}
