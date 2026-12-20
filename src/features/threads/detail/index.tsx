import { useEffect, useRef, useState } from 'react'
import { isAxiosError } from 'axios'
import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { toast } from 'sonner'
import { formatDate } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { fetchThread, fetchThreadMessages } from '../api'
import { statusConfig } from '../constants/header'
import type { Thread, ThreadMessage } from '../type'
import { MessageList } from './message-list'
import { ThreadActions } from './thread-actions'

type LoadError = 'not_found' | 'failed' | null

export function ThreadDetail() {
  const { threadId = '' } = useParams()
  return <ThreadDetailContent key={threadId} threadId={threadId} />
}

function ThreadDetailContent({ threadId }: { threadId: string }) {
  const [threadData, setThreadData] = useState<Thread | null>(null)
  const [messages, setMessages] = useState<ThreadMessage[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<LoadError>(null)
  const hasFetchedInitialData = useRef(false)

  const getThread = async () => {
    try {
      const [thread, threadMessages] = await Promise.all([fetchThread(threadId), fetchThreadMessages(threadId)])
      setThreadData(thread)
      setMessages(threadMessages)
    } catch (error) {
      const status = isAxiosError(error) ? error.response?.status : undefined
      if (status === 404 || status === 422) {
        setLoadError('not_found')
      } else {
        setLoadError('failed')
        toast.error('Could not load thread.')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasFetchedInitialData.current) return
    hasFetchedInitialData.current = true
    getThread()
  }, [])

  const handleReplySent = (thread: Thread, message: string) => {
    setThreadData(thread)
    setMessages((prev) => [...prev, { role: 'human_agent', content: message }])
  }

  const handleRetry = () => {
    setLoading(true)
    setLoadError(null)
    getThread()
  }

  return (
    <>
      <Button variant='ghost' size='sm' className='mb-4 -ms-2' asChild>
        <Link to='/'>
          <ArrowLeft />
          Back to threads
        </Link>
      </Button>

      {loading ? (
        <div className='space-y-3'>
          <Skeleton className='h-8 w-1/2' />
          <Skeleton className='h-5 w-1/3' />
          <Skeleton className='mt-6 h-12 w-2/3' />
          <Skeleton className='ms-auto h-12 w-2/3' />
        </div>
      ) : loadError === 'not_found' ? (
        <div className='py-16 text-center'>
          <h1 className='text-xl font-semibold'>Thread not found</h1>
          <p className='mt-1 text-muted-foreground'>It may have been deleted, or the link is wrong.</p>
        </div>
      ) : loadError === 'failed' || !threadData ? (
        <div className='py-16 text-center'>
          <h1 className='text-xl font-semibold'>Something went wrong</h1>
          <Button variant='outline' className='mt-4' onClick={handleRetry}>
            Try again
          </Button>
        </div>
      ) : (
        <>
          <div className='border-b pb-4'>
            <div className='flex flex-wrap items-center gap-3'>
              <h1 className='text-2xl font-bold tracking-tight break-all'>{threadData.title}</h1>
              <Badge variant={statusConfig[threadData.status].variant}>{statusConfig[threadData.status].label}</Badge>
            </div>
            <dl className='mt-3 flex flex-wrap gap-x-8 gap-y-2 text-sm'>
              {threadData.assigned_agent && (
                <div className='flex gap-2'>
                  <dt className='text-muted-foreground'>Assigned agent</dt>
                  <dd>{threadData.assigned_agent.name}</dd>
                </div>
              )}
              {threadData.handoff_requested_at && (
                <div className='flex gap-2'>
                  <dt className='text-muted-foreground'>Handoff requested</dt>
                  <dd>{formatDate(threadData.handoff_requested_at)}</dd>
                </div>
              )}
              <div className='flex gap-2'>
                <dt className='text-muted-foreground'>Last updated</dt>
                <dd>{formatDate(threadData.updated_at)}</dd>
              </div>
            </dl>
          </div>
          <MessageList messages={messages} />
          <div className='sticky bottom-0 z-10 -mb-6 border-t bg-background pt-4 pb-6'>
            <ThreadActions
              thread={threadData}
              onThreadChange={setThreadData}
              onReplySent={handleReplySent}
              onStale={getThread}
            />
          </div>
        </>
      )}
    </>
  )
}
