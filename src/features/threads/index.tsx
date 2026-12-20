import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import CommonTable from '@/components/common-table'
import Search from '@/components/search'
import TableFooter from '@/components/table-footer'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { fetchThreads } from './api'
import { statusConfig, threadHeaders } from './constants/header'
import type { Thread, ThreadListParams, ThreadStatus } from './type'

const statusOptions = Object.entries(statusConfig) as [ThreadStatus, (typeof statusConfig)[ThreadStatus]][]

export function Threads() {
  const navigate = useNavigate()
  const [threadsData, setThreadsData] = useState<Thread[]>([])
  const [loading, setLoading] = useState(false)

  const [params, setParams] = useState<ThreadListParams>({ page: 1, limit: 10, search: '', status: 'all' })
  const searchTimeout = useRef<ReturnType<typeof setTimeout> | null>(null)
  const hasFetchedInitialData = useRef(false)

  const hasNextPage = threadsData.length === params.limit
  const totalPages = hasNextPage ? params.page + 1 : params.page

  const getThreads = async (next?: Partial<ThreadListParams>) => {
    setLoading(true)
    try {
      setThreadsData(await fetchThreads({ ...params, ...next }))
    } catch {
      toast.error('Could not load threads.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (hasFetchedInitialData.current) return
    hasFetchedInitialData.current = true
    getThreads()
  }, [])

  const handleSearch = (value: string) => {
    setParams((prev) => ({ ...prev, search: value, page: 1 }))
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    searchTimeout.current = setTimeout(() => {
      getThreads({ search: value, page: 1 })
    }, 700)
  }

  const handleStatusChange = (status: ThreadListParams['status']) => {
    if (searchTimeout.current) clearTimeout(searchTimeout.current)
    setParams((prev) => ({ ...prev, status, page: 1 }))
    getThreads({ status, page: 1 })
  }

  const handlePageChange = (page: number) => {
    setParams((prev) => ({ ...prev, page }))
    getThreads({ page })
  }

  const handleRowsPerPageChange = (limit: number) => {
    setParams((prev) => ({ ...prev, limit, page: 1 }))
    getThreads({ limit, page: 1 })
  }

  return (
    <>
      <div className='mb-4 space-y-0.5'>
        <h1 className='text-2xl font-bold tracking-tight'>Threads</h1>
        <p className='text-muted-foreground'>Manage Threads</p>
      </div>

      <div className='mb-3 flex w-full flex-col items-center justify-between gap-2 md:flex-row'>
        <Search
          className='w-full md:w-auto xl:w-[400px]'
          placeholder='Search threads'
          value={params.search}
          onChange={handleSearch}
        />
        <Select
          value={params.status}
          onValueChange={(value) => handleStatusChange(value as ThreadListParams['status'])}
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
        headers={threadHeaders}
        data={threadsData}
        loading={loading}
        rowIdAccessor='id'
        onRowClick={(thread) => navigate(`/threads/${thread.id}`)}
        emptyState={params.search || params.status !== 'all' ? 'No threads match your filters' : 'No threads yet'}
      />

      <TableFooter
        rowsPerPage={params.limit}
        handleRowsPerPageChange={handleRowsPerPageChange}
        currentPage={params.page}
        totalPages={totalPages}
        handlePageChange={handlePageChange}
      />
    </>
  )
}
