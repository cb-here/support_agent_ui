import axios from '@/lib/axiosInstance'
import type { Refund, RefundListParams } from './type'

export const fetchRefunds = async ({ page, limit, search, status }: RefundListParams): Promise<Refund[]> => {
  const response = await axios.get<Refund[]>('/refund', {
    params: {
      limit,
      offset: (page - 1) * limit,
      search: search.trim() || undefined,
      status: status === 'all' ? undefined : status,
    },
  })
  return response.data
}
