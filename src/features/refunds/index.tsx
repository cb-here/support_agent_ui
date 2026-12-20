import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'
import CommonTable from '@/components/common-table'
import Search from '@/components/search'
import TableFooter from '@/components/table-footer'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import type { Refund, RefundListParams, RefundStatus } from './type'
import { fetchRefunds } from './api'
import { DecisionDialog, type PendingDecision } from './components/decision-dialog'
import { refundHeaders, statusConfig } from './constants/header'

const statusOptions = Object.entries(statusConfig) as [RefundStatus, (typeof statusConfig)[RefundStatus]][]

export function Refunds() {
  const [refundsData, setRefundsData] = useState<Refund[]>([])
  const [loading, setLoading] = useState(false)
  const [pendingDecision, setPendingDecision] = useState<PendingDecision | null>(null)

  const [params, setParams] = useState<RefundListParams>({ page: 1, limit: 10, search: '', status: 'pending' })
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hasFetchedInitialData = useRef(false)

  const hasNextPage = refundsData.length === params.limit
  const totalPages = hasNextPage ? params.page + 1 : params.page

  const getRefunds = async (next?: Partial<RefundListParams>) => {
    setLoading(true)
    try {
      setRefundsData(await fetchRefunds({ ...params, ...next }))
    } catch {
      toast.error('Could not load refunds.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasFetchedInitialData.current) return
    hasFetchedInitialData.current = true
    getRefunds()
  }, [])

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }))
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => {
      getRefunds({ search: value, page: 1 })
    }, 700)
  }

  const handleStatusChange = (status: RefundListParams['status']) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    setParams((prev) => ({ ...prev, status, page: 1 }))
    getRefunds({ status, page: 1 })
  }

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }))
    getRefunds({ page })
  }

  const handleRowsPerPageChange = (limit: number) => {
    setParams((prev) => ({ ...prev, limit, page: 1 }))
    getRefunds({ limit, page: 1 })
  }

  return (
    <>
      <div className='mb-4 space-y-0.5'>
        <h1 className='text-2xl font-bold tracking-tight'>Refunds</h1>
        <p className='text-muted-foreground'>Refund requests waiting for a decision will show up here.</p>
      </div>

      <div className='mb-3 flex w-full flex-col items-center justify-between gap-2 md:flex-row'>
        <Search
          className='w-full md:w-auto xl:w-[400px]'
          placeholder='Search refunds'
          value={params.search}
          onChange={handleSearch}
        />
        <Select
          value={params.status}
          onValueChange={(value) => handleStatusChange(value as RefundListParams['status'])}
        >
          <SelectTrigger className='w-full md:w-[180px]'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value='all'>All statuses</SelectItem>
            {statusOptions.map(([value, { label }]) => (
              <SelectItem key={value} value={value}>
                {label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <CommonTable
        headers={refundHeaders}
        data={refundsData}
        loading={loading}
        rowIdAccessor='id'
        actionsWidth={190}
        actions={(refund) =>
          refund.status === 'pending' ? (
            <>
              <Button size='sm' onClick={() => setPendingDecision({ refund, approved: true })}>
                Approve
              </Button>
              <Button size='sm' variant='outline' onClick={() => setPendingDecision({ refund, approved: false })}>
                Reject
              </Button>
            </>
          ) : (
            <span className='text-muted-foreground'>-</span>
          )
        }
        emptyState={params.search || params.status !== 'all' ? 'No refunds match your filters' : 'No refunds yet'}
      />

      <TableFooter
        rowsPerPage={params.limit}
        handleRowsPerPageChange={handleRowsPerPageChange}
        currentPage={params.page}
        totalPages={totalPages}
        handlePageChange={handlePageChange}
      />

      <DecisionDialog
        decision={pendingDecision}
        onClose={() => setPendingDecision(null)}
        onDecided={() => getRefunds()}
      />
    </>
  )
}
