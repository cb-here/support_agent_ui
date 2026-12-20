import { Bot } from 'lucide-react'
import { Button } from '@/components/ui/button'

const suggestions = ['Where is my order?', 'I want to return a product', 'Talk to a human']

type ChatWelcomeProps = {
  onPick: (message: string) => void
  disabled: boolean
}

export function ChatWelcome({ onPick, disabled }: ChatWelcomeProps) {
  return (
    <div className='flex flex-col items-center gap-4 py-20 text-center'>
      <div className='flex size-12 items-center justify-center rounded-full border'>
        <Bot className='size-6' />
      </div>
      <div className='space-y-1'>
        <h2 className='text-xl font-semibold'>How can we help you today?</h2>
        <p className='text-sm text-muted-foreground'>
          Ask about your orders, returns or refunds. A support agent can join if you need one.
        </p>
      </div>
      <div className='flex flex-wrap justify-center gap-2'>
        {suggestions.map((suggestion) => (
          <Button
            key={suggestion}
            variant='outline'
            size='sm'
            className='rounded-full'
            disabled={disabled}
            onClick={() => onPick(suggestion)}
          >
            {suggestion}
          </Button>
        ))}
      </div>
    </div>
  )
}
