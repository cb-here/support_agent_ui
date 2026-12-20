import { useState } from 'react'
import { isAxiosError } from 'axios'
import { toast } from 'sonner'
import { formatPaise } from '@/lib/utils'
import { ConfirmDialog } from '@/components/confirm-dialog'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { decideRefund } from '../api'
import type { Refund } from '../type'

const MAX_LENGTH = 500

export type PendingDecision = { refund: Refund; approved: boolean }

type DecisionDialogProps = {
  decision: PendingDecision | null
  onClose: () => void
  onDecided: () => void
}

export function DecisionDialog({ decision, onClose, onDecided }: DecisionDialogProps) {
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const handleOpenChange = (open: boolean) => {
    if (open || submitting) return
    setNote('')
    onClose()
  }

  const handleConfirm = async () => {
    if (!decision) return
    setSubmitting(true)
    try {
      await decideRefund(decision.refund.id, { approved: decision.approved, note })
      toast.success(
        decision.approved ? `Refund #${decision.refund.id} approved.` : `Refund #${decision.refund.id} rejected.`
      )
      setNote('')
      onClose()
      onDecided()
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      if (status === 409 || status === 404) {
        toast.error(status === 409 ? 'This refund was already decided.' : 'This refund no longer exists.')
        setNote('')
        onClose()
        onDecided()
      } else {
        toast.error('Could not save the decision.')
      }
    } finally {
      setSubmitting(false)
    }
  }

  const approved = decision?.approved ?? true
  const refundLabel = decision ? `#${decision.refund.id} (${formatPaise(decision.refund.amount_paise)})` : ''

  return (
    <ConfirmDialog
      open={decision !== null}
      onOpenChange={handleOpenChange}
      title={approved ? `Approve refund ${refundLabel}?` : `Reject refund ${refundLabel}?`}
      desc={
        approved
          ? 'The customer will get this amount back. This cannot be undone.'
          : 'The customer will not get a refund for this request. This cannot be undone.'
      }
      confirmText={submitting ? 'Saving...' : approved ? 'Approve' : 'Reject'}
      destructive={!approved}
      isLoading={submitting}
      handleConfirm={handleConfirm}
    >
      <div className='space-y-2'>
        <Label htmlFor='decision-note'>Note (optional)</Label>
        <Textarea
          id='decision-note'
          value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={
            approved ? 'e.g. Verified defect from the description.' : 'e.g. Outside the 5 day return window.'
          }
          className='max-h-40'
          maxLength={MAX_LENGTH}
          disabled={submitting}
        />
      </div>
    </ConfirmDialog>
  )
}
