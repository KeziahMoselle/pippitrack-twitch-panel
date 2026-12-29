import { FiRefreshCcw } from "react-icons/fi";
import { timeAgo } from '../libs/timeAgo'

const intl = new Intl.DateTimeFormat(navigator.language, {
  hour: 'numeric',
  minute: 'numeric',
})

export default function UpdatedAt({ date }) {
  return (
    <div title={`Updated ${timeAgo(date)}`} className="updated-at-badge">
      <FiRefreshCcw className="h-3 w-3" /> {intl.format(date)}
    </div>
  )
}
