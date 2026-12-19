import axios from '@/lib/axiosInstance'
import type { Thread, ThreadListParams } from './type'

export const fetchThreads = async ({ page, limit, search, status }: ThreadListParams): Promise<Thread[]> => {
  const response = await axios.get<Thread[]>('/thread', {
    params: {
      limit,
      offset: (page - 1) * limit,
      search: search.trim() || undefined,
      status: status === 'all' ? undefined : status,
    },
  })
  return response.data
}
