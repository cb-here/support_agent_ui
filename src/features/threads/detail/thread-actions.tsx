import { useState } from 'react'
import { isAxiosError } from 'axios'
import { toast } from 'sonner'
import { useAuth } from '@/context/auth-provider'
import { Button } from '@/components/ui/button'
import { claimThread } from '../api'
import type { Thread } from '../type'
import { ReleaseDialog } from './release-dialog'
import { ReplyBox } from './reply-box'

type ThreadActionsProps = {
  thread: Thread
  onThreadChange: (thread: Thread) => void
  onReplySent: (thread: Thread, message: string) => void
  onStale: () => void
}

export function ThreadActions({ thread, onThreadChange, onReplySent, onStale }: ThreadActionsProps) {
  const { user } = useAuth()
  const [claiming, setClaiming] = useState(false)
  const [releaseOpen, setReleaseOpen] = useState(false)

  const handleClaim = async () => {
    setClaiming(true)
    try {
      onThreadChange(await claimThread(thread.id))
      toast.success('Thread claimed. You can reply now.')
    } catch (error) {
      if (isAxiosError(error) && error.response?.status === 409) {
        toast.error('Someone else already picked up this thread.')
        onStale()
      } else {
        toast.error('Could not claim thread.')
      }
    } finally {
      setClaiming(false)
    }
  }

  if (thread.status === 'bot') {
    return <p className='text-sm text-muted-foreground'>The bot is handling this conversation.</p>
  }

  if (thread.status === 'waiting_for_human') {
    return (
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <p className='text-sm text-muted-foreground'>The customer is waiting for a human agent.</p>
        <Button onClick={handleClaim} disabled={claiming}>
          {claiming ? 'Claiming...' : 'Claim thread'}
        </Button>
      </div>
    )
  }

  if (thread.assigned_agent_id !== user?.id) {
    return (
      <p className='text-sm text-muted-foreground'>
        {thread.assigned_agent?.name ?? 'Another agent'} is handling this conversation.
      </p>
    )
  }

  return (
    <div className='space-y-3'>
      <div className='flex flex-wrap items-center justify-between gap-3'>
        <p className='text-sm text-muted-foreground'>You are handling this conversation.</p>
        <Button variant='outline' size='sm' onClick={() => setReleaseOpen(true)}>
          Hand back to bot
        </Button>
      </div>
      <ReplyBox threadId={thread.id} onSent={onReplySent} onStale={onStale} />
      <ReleaseDialog
        threadId={thread.id}
        open={releaseOpen}
        onOpenChange={setReleaseOpen}
        onReleased={onStale}
        onStale={onStale}
      />
    </div>
  )
}
