import { formatDate } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import type { HeaderType } from '@/components/common-table'
import type { Thread, ThreadStatus } from '../type'

export const statusConfig: Record<ThreadStatus, { label: string; variant: 'default' | 'secondary' | 'outline' }> = {
  bot: { label: 'Bot', variant: 'secondary' },
  waiting_for_human: { label: 'Waiting', variant: 'default' },
  human: { label: 'With agent', variant: 'outline' },
}

export const threadHeaders: HeaderType<Thread>[] = [
  {
    label: 'Title',
    render: (thread) => (
      <span className='font-medium text-foreground' title={thread.title}>
        {thread.title}
      </span>
    ),
  },
  {
    label: 'Status',
    width: 140,
    render: (thread) => {
      const { label, variant } = statusConfig[thread.status]
      return <Badge variant={variant}>{label}</Badge>
    },
  },
  {
    label: 'Handoff requested',
    width: 190,
    render: (thread) => formatDate(thread.handoff_requested_at),
  },
  {
    label: 'Assigned agent',
    width: 160,
    render: (thread) => thread.assigned_agent?.name ?? '-',
  },
  {
    label: 'Last updated',
    width: 170,
    render: (thread) => formatDate(thread.updated_at),
  },
]
