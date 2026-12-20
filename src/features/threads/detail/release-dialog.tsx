import { useState } from 'react'
import { isAxiosError } from 'axios'
import { toast } from 'sonner'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { releaseThread } from '../api'

const MAX_LENGTH = 5000

type ReleaseDialogProps = {
  threadId: string
  open: boolean
  onOpenChange: (open: boolean) => void
  onReleased: () => void
  onStale: () => void
}

export function ReleaseDialog({ threadId, open, onOpenChange, onReleased, onStale }: ReleaseDialogProps) {
  const [message, setMessage] = useState('')
  const [releasing, setReleasing] = useState(false)

  const handleOpenChange = (next: boolean) => {
    if (releasing) return
    if (!next) setMessage('')
    onOpenChange(next)
  }

  const handleRelease = async () => {
    setReleasing(true)
    try {
      await releaseThread(threadId, message)
      toast.success('Thread handed back to the bot.')
      setMessage('')
      onOpenChange(false)
      onReleased()
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      if (status === 403 || status === 409) {
        toast.error('You are no longer handling this thread.')
        onOpenChange(false)
        onStale()
      } else {
        toast.error('Could not release thread.')
      }
    } finally {
      setReleasing(false)
    }
  }

  return (
    <ConfirmDialog
      open={open}
      onOpenChange={handleOpenChange}
      title='Hand back to the bot?'
      desc='The bot will take over this conversation again. The customer will be told that you have left.'
      confirmText={releasing ? 'Releasing...' : 'Release'}
      isLoading={releasing}
      handleConfirm={handleRelease}
    >
      <div className='space-y-2'>
        <Label htmlFor='release-message'>Closing message (optional)</Label>
        <Textarea
          id='release-message'
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          placeholder='e.g. Your issue is resolved. The assistant can help with anything else.'
          className='max-h-40'
          maxLength={MAX_LENGTH}
          disabled={releasing}
        />
      </div>
    </ConfirmDialog>
  )
}
