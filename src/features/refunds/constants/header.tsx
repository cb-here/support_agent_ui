import { formatDate, formatPaise } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { HeaderType } from '@/components/common-table'
import type { Refund, RefundStatus } from '../type'

export const statusConfig: Record<RefundStatus, { label: string; variant: 'warning' | 'success' | 'error' }> = {
  pending: { label: 'Pending', variant: 'warning' },
  approved: { label: 'Approved', variant: 'success' },
  rejected: { label: 'Rejected', variant: 'error' },
}

export const refundHeaders: HeaderType<Refund>[] = [
  {
    label: 'Refund',
    width: 100,
    render: (refund) => <span className='font-medium text-foreground'>#{refund.id}</span>,
  },
  {
    label: 'Reason',
    render: (refund) => (
      <span className='text-foreground' title={refund.reason}>
        {refund.reason}
      </span>
    ),
  },
  {
    label: 'Amount',
    width: 130,
    render: (refund) => <span className='font-medium text-foreground'>{formatPaise(refund.amount_paise)}</span>,
  },
  {
    label: 'Qty',
    width: 80,
    render: (refund) => refund.quantity,
  },
  {
    label: 'Status',
    width: 130,
    render: (refund) => {
      const { label, variant } = statusConfig[refund.status]
      return <Badge variant={variant}>{label}</Badge>
    },
  },
  {
    label: 'Reviewed by',
    width: 160,
    render: (refund) => refund.reviewed_by_agent?.name ?? '-',
  },
  {
    label: 'Requested',
    width: 170,
    render: (refund) => formatDate(refund.created_at),
  },
]
