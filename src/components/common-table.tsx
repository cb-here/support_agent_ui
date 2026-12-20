import type React from 'react'
import { cn } from '@/lib/utils'
import { Skeleton } from '@/components/ui/skeleton'

export type HeaderType<T> = {
  label: React.ReactNode
  render: (item: T) => React.ReactNode
  className?: string
  headerClassName?: string
  width?: number
}

type CommonTableProps<T> = {
  headers: HeaderType<T>[]
  data: T[]
  loading?: boolean
  actions?: (item: T) => React.ReactNode
  rowIdAccessor?: keyof T
  emptyState?: React.ReactNode
  className?: string
  actionsWidth?: number
  onRowClick?: (item: T) => void
}

const cellBorder = 'border-b border-r border-border last:border-r-0'
const rowHover = 'group-hover:bg-[color-mix(in_oklab,var(--muted)_50%,var(--background))]'

export default function CommonTable<T>({
  headers,
  data,
  loading = false,
  actions,
  rowIdAccessor = '_id' as keyof T,
  emptyState = 'No data available',
  className,
  actionsWidth = 110,
  onRowClick,
}: CommonTableProps<T>) {
  const columnCount = headers.length + (actions ? 1 : 0)
  const widthStyle = (width?: number) => (width ? { width, minWidth: width, maxWidth: width } : undefined)
  const flexibleMinWidth = 240
  const tableMinWidth =
    headers.reduce((sum, header) => sum + (header.width ?? flexibleMinWidth), 0) + (actions ? actionsWidth : 0)

  return (
    <div
      className={cn(
        'relative max-h-[calc(100svh-18rem)] max-w-full overflow-auto rounded-lg border border-border bg-background',
        className
      )}
    >
      <table className='border-separate border-spacing-0 text-sm' style={{ tableLayout: 'fixed', width: '100%', minWidth: tableMinWidth }}>
        <thead>
          <tr>
            {headers.map((header, idx) => (
              <th
                key={idx}
                style={widthStyle(header.width)}
                className={cn(
                  cellBorder,
                  'sticky top-0 z-20 bg-muted px-4 py-3 text-xs font-medium tracking-wide text-muted-foreground uppercase',
                  idx === 0 ? 'z-30 text-left md:left-0' : 'text-center',
                  header.headerClassName
                )}
              >
                <span className='block truncate'>{header.label}</span>
              </th>
            ))}
            {actions && (
              <th
                style={widthStyle(actionsWidth)}
                className={cn(
                  cellBorder,
                  'sticky top-0 z-30 bg-muted px-4 py-3 md:right-0 text-center text-xs font-medium tracking-wide text-muted-foreground uppercase'
                )}
              >
                Actions
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {loading ? (
            Array.from({ length: 6 }).map((_, rowIdx) => (
              <tr key={`skeleton-${rowIdx}`}>
                {Array.from({ length: columnCount }).map((_, colIdx) => (
                  <td key={colIdx} className={cn(cellBorder, 'px-4 py-4')}>
                    <Skeleton className={cn('h-4', colIdx === 0 ? 'w-3/4' : 'mx-auto w-1/2')} />
                  </td>
                ))}
              </tr>
            ))
          ) : data.length === 0 ? (
            <tr>
              <td colSpan={columnCount} className='h-[150px] text-center text-base text-muted-foreground'>
                {emptyState}
              </td>
            </tr>
          ) : (
            data.map((item, rowIdx) => (
              <tr
                key={String(item[rowIdAccessor] ?? rowIdx)}
                className={cn('group', onRowClick && 'cursor-pointer')}
                onClick={onRowClick ? () => onRowClick(item) : undefined}
                onKeyDown={
                  onRowClick
                    ? (event) => {
                        if (event.key === 'Enter') onRowClick(item)
                      }
                    : undefined
                }
                tabIndex={onRowClick ? 0 : undefined}
              >
                {headers.map((header, idx) => (
                  <td
                    key={idx}
                    style={widthStyle(header.width)}
                    className={cn(
                      cellBorder,
                      'bg-background px-4 py-3 transition-colors',
                      rowHover,
                      idx === 0 ? 'z-10 text-left md:sticky md:left-0' : 'text-center text-muted-foreground',
                      header.className
                    )}
                  >
                    <div className='truncate'>{header.render(item) ?? '-'}</div>
                  </td>
                ))}
                {actions && (
                  <td
                    style={widthStyle(actionsWidth)}
                    className={cn(
                      cellBorder,
                      'z-10 bg-background px-4 py-3 text-center transition-colors md:sticky md:right-0',
                      rowHover
                    )}
                    onClick={(event) => event.stopPropagation()}
                  >
                    <div className='inline-flex items-center justify-center gap-1'>{actions(item)}</div>
                  </td>
                )}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  )
}
