import { CheckCircle2, CircleHelp, Clock3, Undo2 } from 'lucide-react'

export const STATUS = {
  paid: { label: 'Paid', icon: CheckCircle2 },
  pending: { label: 'Pending', icon: Clock3 },
  refunded: { label: 'Refunded', icon: Undo2 },
}

export default function StatusBadge({ status }) {
  const { label, icon: Icon } = STATUS[status] ?? { label: status, icon: CircleHelp }
  return <span className={`status ${status}`}><Icon size={13} /> {label}</span>
}
