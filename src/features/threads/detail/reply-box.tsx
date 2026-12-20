import { useState } from 'react'
import { isAxiosError } from 'axios'
import { SendHorizontal } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { replyToThread } from '../api'
import type { Thread } from '../type'

const MAX_LENGTH = 5000

type ReplyBoxProps = {
  threadId: string
  onSent: (thread: Thread, message: string) => void
  onStale: () => void
}

export function ReplyBox({ threadId, onSent, onStale }: ReplyBoxProps) {
  const [message, setMessage] = useState('')
  const [sending, setSending] = useState(false)

  const trimmed = message.trim()
  const canSend = trimmed.length > 0 && trimmed.length <= MAX_LENGTH && !sending

  const handleSend = async () => {
    if (!canSend) return
    setSending(true)
    try {
      const thread = await replyToThread(threadId, trimmed)
      onSent(thread, trimmed)
      setMessage('')
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      if (status === 403 || status === 409) {
        toast.error('You are no longer handling this thread.')
        onStale()
      } else {
        toast.error('Could not send reply.')
      }
    } finally {
      setSending(false)
    }
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <div className='space-y-2'>
      <div className='flex items-end gap-2'>
        <Textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Write a reply to the customer'
          className='max-h-40'
          maxLength={MAX_LENGTH}
          disabled={sending}
        />
        <Button onClick={handleSend} disabled={!canSend} size='icon' aria-label='Send reply'>
          <SendHorizontal />
        </Button>
      </div>
      <p className='text-xs text-muted-foreground'>Enter to send, Shift + Enter for a new line.</p>
    </div>
  )
}
