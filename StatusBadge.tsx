import type { DeliveryStatus } from '../lib/types'
import { STATUS_LABEL } from '../lib/format'

const COLORS: Record<DeliveryStatus, string> = {
  pendente: 'bg-amber-100 text-amber-800',
  aceita: 'bg-sky-100 text-sky-800',
  em_rota: 'bg-violet-100 text-violet-800',
  entregue: 'bg-emerald-100 text-emerald-800',
  cancelada: 'bg-neutral-200 text-neutral-600'
}

export default function StatusBadge({ status }: { status: DeliveryStatus }) {
  return <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${COLORS[status]}`}>{STATUS_LABEL[status]}</span>
}
