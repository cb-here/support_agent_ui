export type ThreadStatus = 'bot' | 'waiting_for_human' | 'human'

export type Thread = {
  id: string
  title: string
  created_at: string
  updated_at: string
  status: ThreadStatus
  handoff_requested_at: string | null
  assigned_agent_id: number | null
  assigned_agent: AgentSummary | null
}

export type AgentSummary = {
  id: number
  name: string
}

export type ThreadListParams = {
  page: number
  limit: number
  search: string
  status: ThreadStatus | 'all'
}

export type MessageRole = 'customer' | 'bot' | 'human_agent'

export type ThreadMessage = {
  role: MessageRole
  content: string
}

export type ThreadMessagesResponse = {
  thread_id: string
  messages: ThreadMessage[]
}
