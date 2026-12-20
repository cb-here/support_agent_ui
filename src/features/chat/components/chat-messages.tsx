import { useEffect, useRef } from 'react'
import { Bot, Headset } from 'lucide-react'
import { cn } from '@/lib/utils'
import type { ChatMessage } from '../type'
import { ChatMarkdown } from './chat-markdown'

type ChatMessagesProps = {
  messages: ChatMessage[]
  typing: boolean
}

function Avatar({ role }: { role: 'bot' | 'human_agent' }) {
  const Icon = role === 'bot' ? Bot : Headset
  return (
    <div
      className={cn(
        'flex size-8 shrink-0 items-center justify-center rounded-full border',
        role === 'human_agent' && 'border-primary/40 bg-primary/10 text-primary'
      )}
    >
      <Icon className='size-4' />
    </div>
  )
}

function MessageBubble({ message }: { message: ChatMessage }) {
  if (message.role === 'customer') {
    return (
      <div className='flex justify-end'>
        <div className='max-w-[80%] rounded-2xl rounded-br-sm bg-primary px-4 py-2 text-sm break-words whitespace-pre-wrap text-primary-foreground'>
          {message.content}
        </div>
      </div>
    )
  }

  const isAgent = message.role === 'human_agent'
  return (
    <div className='flex items-end gap-2'>
      <Avatar role={message.role} />
      <div className='flex max-w-[80%] flex-col gap-1'>
        <span className='px-1 text-xs text-muted-foreground'>{isAgent ? 'Support agent' : 'Assistant'}</span>
        <div
          className={cn(
            'rounded-2xl rounded-bl-sm px-4 py-2 text-sm break-words',
            isAgent ? 'border border-primary/30 bg-primary/10 whitespace-pre-wrap' : 'bg-muted'
          )}
        >
          {isAgent ? message.content : <ChatMarkdown content={message.content} />}
        </div>
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className='flex items-end gap-2'>
      <Avatar role='bot' />
      <div className='flex gap-1 rounded-2xl rounded-bl-sm bg-muted px-4 py-3' aria-label='Assistant is typing'>
        {[0, 150, 300].map((delay) => (
          <span
            key={delay}
            className='size-1.5 animate-bounce rounded-full bg-muted-foreground'
            style={{ animationDelay: `${delay}ms` }}
          />
        ))}
      </div>
    </div>
  )
}

export function ChatMessages({ messages, typing }: ChatMessagesProps) {
  const bottomRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: 'end' })
  }, [messages, typing])

  return (
    <div className='space-y-4 py-6'>
      {messages.map((message, idx) => (
        <MessageBubble key={idx} message={message} />
      ))}
      {typing && <TypingIndicator />}
      <div ref={bottomRef} />
    </div>
  )
}
