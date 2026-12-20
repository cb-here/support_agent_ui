import { useEffect, useRef, useState } from 'react'
import { isAxiosError } from 'axios'
import { Clock, Headset, Loader2, LogOut, SquarePen } from 'lucide-react'
import { Navigate, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { clearCustomerSession, getCustomerSession } from '@/lib/session'
import { Logo } from '@/assets/logo'
import { Button } from '@/components/ui/button'
import { fetchChatMessages, sendChatMessage } from './api'
import { ChatComposer } from './components/chat-composer'
import { ChatMessages } from './components/chat-messages'
import { ChatWelcome } from './components/chat-welcome'
import { clearChatThreadId, getChatThreadId, saveChatThreadId } from './storage'
import type { ChatMessage, ChatStatus } from './type'

const POLL_INTERVAL = 5000

const statusNotes: Partial<Record<ChatStatus, { icon: typeof Clock; text: string }>> = {
  waiting_for_human: { icon: Clock, text: 'Our support team has your message and will reply here soon.' },
  human: { icon: Headset, text: 'A support agent has joined the conversation.' },
}

const errorStatus = (error: unknown) => (isAxiosError(error) ? error.response?.status : undefined)

export function Chat() {
  const session = getCustomerSession()
  if (!session) return <Navigate to='/chat/sign-in' replace />
  return <ChatScreen key={session.customerId} customerId={session.customerId} email={session.email} />
}

type ChatScreenProps = {
  customerId: number
  email: string
}

function ChatScreen({ customerId, email }: ChatScreenProps) {
  const navigate = useNavigate()
  const [initialThreadId] = useState(() => getChatThreadId(customerId))
  const [threadId, setThreadId] = useState<string | null>(initialThreadId)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [status, setStatus] = useState<ChatStatus | null>(null)
  const [loading, setLoading] = useState(initialThreadId !== null)
  const [sending, setSending] = useState(false)

  const sendingRef = useRef(false)
  const versionRef = useRef(0)
  const hasFetchedInitialData = useRef(false)

  const resetConversation = () => {
    versionRef.current += 1
    clearChatThreadId(customerId)
    setThreadId(null)
    setMessages([])
    setStatus(null)
  }

  useEffect(() => {
    if (hasFetchedInitialData.current || !initialThreadId) return
    hasFetchedInitialData.current = true

    fetchChatMessages(initialThreadId)
      .then((data) => setMessages(data.messages))
      .catch((error) => {
        const code = errorStatus(error)
        if (code === 404 || code === 422) {
          clearChatThreadId(customerId)
          setThreadId(null)
        } else if (code !== 401) {
          toast.error('Could not load your conversation.')
        }
      })
      .finally(() => setLoading(false))
  }, [initialThreadId, customerId])

  const shouldPoll = threadId !== null && status !== 'bot' && !loading

  useEffect(() => {
    if (!threadId || !shouldPoll) return

    const timer = window.setInterval(async () => {
      if (document.visibilityState !== 'visible' || sendingRef.current) return
      const version = versionRef.current
      try {
        const data = await fetchChatMessages(threadId)
        if (version === versionRef.current && !sendingRef.current) setMessages(data.messages)
      } catch {
        return
      }
    }, POLL_INTERVAL)

    return () => window.clearInterval(timer)
  }, [threadId, shouldPoll])

  const handleSend = async (text: string): Promise<boolean> => {
    if (sendingRef.current) return false
    sendingRef.current = true
    versionRef.current += 1
    setSending(true)
    setMessages((prev) => [...prev, { role: 'customer', content: text }])

    try {
      const response = await sendChatMessage({ message: text, thread_id: threadId })
      if (response.thread_id !== threadId) {
        saveChatThreadId(customerId, response.thread_id)
        setThreadId(response.thread_id)
      }
      setStatus(response.status)

      if (response.status === 'bot') {
        const reply = response.reply
        if (reply) setMessages((prev) => [...prev, { role: 'bot', content: reply }])
      } else {
        const data = await fetchChatMessages(response.thread_id)
        setMessages(data.messages)
      }
      return true
    } catch (error) {
      setMessages((prev) => prev.slice(0, -1))
      const code = errorStatus(error)
      if (code === 404 || code === 422) {
        resetConversation()
        toast.error('This conversation is no longer available. Send your message again to start a new one.')
      } else if (code !== 401) {
        toast.error('Could not send your message. Please try again.')
      }
      return false
    } finally {
      sendingRef.current = false
      setSending(false)
    }
  }

  const handleSignOut = () => {
    clearCustomerSession()
    navigate('/chat/sign-in', { replace: true })
  }

  const note = status ? statusNotes[status] : undefined
  const showTyping = sending && status !== 'waiting_for_human' && status !== 'human'

  return (
    <div className='flex h-svh flex-col'>
      <header className='flex items-center justify-between border-b px-4 py-3'>
        <div className='flex items-center gap-2'>
          <Logo className='size-7' />
          <span className='font-semibold'>Support</span>
        </div>
        <div className='flex items-center gap-2'>
          <span className='mr-1 hidden text-sm text-muted-foreground sm:inline'>{email}</span>
          {threadId && (
            <Button variant='outline' size='sm' onClick={resetConversation} disabled={sending}>
              <SquarePen />
              New chat
            </Button>
          )}
          <Button variant='ghost' size='sm' onClick={handleSignOut}>
            <LogOut />
            Sign out
          </Button>
        </div>
      </header>

      <main className='flex-1 overflow-y-auto'>
        <div className='mx-auto w-full max-w-3xl px-4'>
          {loading ? (
            <div className='flex items-center justify-center gap-2 py-20 text-muted-foreground'>
              <Loader2 className='size-4 animate-spin' />
              Loading your conversation
            </div>
          ) : messages.length === 0 ? (
            <ChatWelcome onPick={handleSend} disabled={sending} />
          ) : (
            <ChatMessages messages={messages} typing={showTyping} />
          )}
        </div>
      </main>

      <footer className='border-t'>
        <div className='mx-auto w-full max-w-3xl space-y-3 px-4 py-3'>
          {note && (
            <div className='flex items-center justify-center gap-2 text-sm text-muted-foreground'>
              <note.icon className='size-4' />
              {note.text}
            </div>
          )}
          <ChatComposer disabled={sending || loading} onSend={handleSend} />
        </div>
      </footer>
    </div>
  )
}
