import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'

type TableFooterProps = {
  rowsPerPage: number
  handleRowsPerPageChange: (limit: number) => void
  currentPage: number
  totalPages: number
  handlePageChange: (page: number) => void
  pageSizeOptions?: number[]
}

export default function TableFooter({
  rowsPerPage,
  handleRowsPerPageChange,
  currentPage,
  totalPages,
  handlePageChange,
  pageSizeOptions = [10, 20, 50],
}: TableFooterProps) {
  return (
    <div className='mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 text-sm text-muted-foreground'>
      <div className='flex items-center gap-2'>
        <span className='hidden sm:inline'>Rows per page</span>
        <Select value={String(rowsPerPage)} onValueChange={(value) => handleRowsPerPageChange(Number(value))}>
          <SelectTrigger size='sm' className='w-[72px]'>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {pageSizeOptions.map((size) => (
              <SelectItem key={size} value={String(size)}>
                {size}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>


      <div className='flex items-center gap-2'>
        <Button
          variant='outline'
          size='icon'
          className='size-8'
          disabled={currentPage <= 1}
          onClick={() => handlePageChange(currentPage - 1)}
        >
          <ChevronLeft className='size-4' />
        </Button>
        <span className='whitespace-nowrap'>
          Page {totalPages === 0 ? 0 : currentPage} of {totalPages}
        </span>
        <Button
          variant='outline'
          size='icon'
          className='size-8'
          disabled={currentPage >= totalPages}
          onClick={() => handlePageChange(currentPage + 1)}
        >
          <ChevronRight className='size-4' />
        </Button>
      </div>
    </div>
  )
}
