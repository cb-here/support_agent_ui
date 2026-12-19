import { SearchIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'

type SearchProps = {
  value: string
  onChange: (value: string) => void
  placeholder?: string
  className?: string
}

export default function Search({ value, onChange, placeholder = 'Search', className }: SearchProps) {
  return (
    <div className={cn('relative', className)}>
      <SearchIcon className='pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground' />
      <Input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className='pl-9'
      />
    </div>
  )
}
