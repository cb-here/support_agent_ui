import { useState } from 'react'
import { SendHorizontal } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'

const MAX_LENGTH = 5000

type ChatComposerProps = {
  disabled: boolean
  onSend: (message: string) => Promise<boolean>
}

export function ChatComposer({ disabled, onSend }: ChatComposerProps) {
  const [message, setMessage] = useState('')

  const trimmed = message.trim()
  const canSend = trimmed.length > 0 && trimmed.length <= MAX_LENGTH && !disabled

  const handleSend = async () => {
    if (!canSend) return
    setMessage('')
    const sent = await onSend(trimmed)
    if (!sent) setMessage(trimmed)
  }

  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault()
      handleSend()
    }
  }

  return (
    <div className='space-y-2'>
      <div className='flex items-end gap-2 rounded-2xl border bg-background p-2 shadow-sm focus-within:ring-[3px] focus-within:ring-ring/50'>
        <Textarea
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder='Type your message'
          rows={1}
          maxLength={MAX_LENGTH}
          autoFocus
          className='max-h-40 min-h-10 resize-none border-0 bg-transparent shadow-none focus-visible:ring-0 dark:bg-transparent'
        />
        <Button onClick={handleSend} disabled={!canSend} size='icon' className='rounded-full' aria-label='Send message'>
          <SendHorizontal />
        </Button>
      </div>
      <p className='text-center text-xs text-muted-foreground'>Enter to send, Shift + Enter for a new line.</p>
    </div>
  )
}
