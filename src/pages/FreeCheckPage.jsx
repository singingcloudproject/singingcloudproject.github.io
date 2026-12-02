import { FreeCheck, Referral } from '../components/Sections.jsx'
import { useMeta } from '../lib/meta.js'
import { useI18n } from '../i18n.jsx'

export default function FreeCheckPage() {
  const { t } = useI18n()
  useMeta(t.checkPage.title, t.checkPage.desc)
  return (
    <div className="pt-16">
      <FreeCheck headingLevel={1} />
      <Referral />
    </div>
  )
}
