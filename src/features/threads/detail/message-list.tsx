import { useEffect, useRef } from 'react'
import { cn } from '@/lib/utils'
import type { MessageRole, ThreadMessage } from '../type'

const roleConfig: Record<MessageRole, { label: string; bubble: string; align: string }> = {
  customer: {
    label: 'Customer',
    bubble: 'bg-muted text-foreground',
    align: 'items-start',
  },
  bot: {
    label: 'Bot',
    bubble: 'bg-secondary text-secondary-foreground border',
    align: 'items-end',
  },
  human_agent: {
    label: 'Agent',
    bubble: 'bg-primary text-primary-foreground',
    align: 'items-end',
  },
}

export function MessageList({ messages }: { messages: ThreadMessage[] }) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages])

  if (messages.length === 0) {
    return <p className='py-16 text-center text-muted-foreground'>No messages in this thread yet.</p>
  }

  return (
    <div className='space-y-4 py-4'>
      {messages.map((message, idx) => {
        const { label, bubble, align } = roleConfig[message.role]
        return (
          <div key={idx} className={cn('flex flex-col gap-1', align)}>
            <span className='px-1 text-xs text-muted-foreground'>{label}</span>
            <div className={cn('max-w-[75%] rounded-lg px-4 py-2 text-sm break-words whitespace-pre-wrap', bubble)}>
              {message.content}
            </div>
          </div>
        )
      })}
      <div ref={bottomRef} className='scroll-mb-56' />
    </div>
  )
}
