import { FreeCheck, Referral } from '../components/Sections.jsx'
import { useMeta } from '../lib/meta.js'

export default function FreeCheckPage() {
  useMeta('Free Website Check', 'Send me your website and I’ll review it the way a buyer would, then send you 3 specific fixes that would bring more enquiries. Free, no obligation.')
  return (
    <div className="pt-16">
      <FreeCheck headingLevel={1} />
      <Referral />
    </div>
  )
}
