export type RefundStatus = 'pending' | 'approved' | 'rejected'

export type Refund = {
  id: number
  order_item_id: number
  quantity: number
  amount_paise: number
  status: RefundStatus
  reason: string 
  reviewed_by: string | null
  reviewed_at: string | null
  review_note: string | null
  created_at: string
  updated_at: string
}


export type RefundListParams = {
  page: number
  limit: number
  search: string
  status: RefundStatus | 'all'
}
