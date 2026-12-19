import { cn } from '@/lib/utils'

type LogoProps = {
  className?: string
}

export function Logo({ className }: LogoProps) {
  return (
    <>
      <img
        src='/images/logo/cb-logo.png'
        alt='Support Agent'
        className={cn('size-6 dark:hidden', className)}
      />
      <img
        src='/images/logo/cb-logo-light.png'
        alt='Support Agent'
        className={cn('hidden size-6 dark:block', className)}
      />
    </>
  )
}
