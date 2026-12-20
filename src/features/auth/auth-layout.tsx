import { Logo } from '@/assets/logo'
import { cn } from '@/lib/utils'
import dashboardLight from './assets/dashboard-light.png'

type AuthLayoutProps = {
  title: string
  description?: React.ReactNode
  footer?: React.ReactNode
  showPreview?: boolean
  children: React.ReactNode
}

export function AuthLayout({
  title,
  description,
  footer,
  showPreview = true,
  children,
}: AuthLayoutProps) {
  return (
    <div
      className={cn(
        'relative container grid h-svh flex-col items-center justify-center lg:max-w-none lg:px-0',
        showPreview && 'lg:grid-cols-2'
      )}
    >
      <div className='lg:p-8'>
        <div className='mx-auto flex w-full flex-col justify-center space-y-2 py-8 sm:w-120 sm:p-8'>
          <div className='mb-4 flex items-center justify-center'>
            <Logo className='me-2 size-9' />
            <h1 className='text-xl font-medium'>Support Agent</h1>
          </div>
        </div>
        <div className='mx-auto flex w-full max-w-sm flex-col justify-center space-y-2'>
          <div className='flex flex-col space-y-2 text-start'>
            <h2 className='text-lg font-semibold tracking-tight'>{title}</h2>
            {description && (
              <p className='text-sm text-muted-foreground'>{description}</p>
            )}
          </div>
          {children}
          {footer && (
            <p className='pt-4 text-center text-sm text-muted-foreground'>
              {footer}
            </p>
          )}
        </div>
      </div>
      {showPreview && (
        <div
          className={cn(
            'relative h-full overflow-hidden bg-muted max-lg:hidden',
            '[&>img]:absolute [&>img]:top-[15%] [&>img]:left-20 [&>img]:h-full [&>img]:w-full [&>img]:object-cover [&>img]:object-top-left [&>img]:select-none'
          )}
        >
          <img
            src={dashboardLight}
            width={1853}
            height={906}
            alt='Dashboard preview'
          />
        </div>
      )}
    </div>
  )
}
