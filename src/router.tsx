import { createBrowserRouter, Outlet, redirect, type LoaderFunctionArgs } from 'react-router'
import { getCustomerSession, getSession } from '@/lib/session'
import { AuthProvider } from '@/context/auth-provider'
import { Toaster } from '@/components/ui/sonner'
import { MainLayout } from '@/components/layout/main-layout'
import { SignIn } from '@/features/auth/sign-in'
import { ForbiddenError } from '@/features/errors/forbidden'
import { GeneralError } from '@/features/errors/general-error'
import { NotFoundError } from '@/features/errors/not-found-error'
import { UnauthorisedError } from '@/features/errors/unauthorized-error'
import { Refunds } from '@/features/refunds'
import { Chat } from '@/features/chat'
import { CustomerSignIn } from '@/features/chat/sign-in'
import { Threads } from '@/features/threads'
import { ThreadDetail } from '@/features/threads/detail'

function RootLayout() {
  return (
    <AuthProvider>
      <Outlet />
      <Toaster duration={5000} />
    </AuthProvider>
  )
}

function requireAgent({ request }: LoaderFunctionArgs) {
  if (getSession()) return null
  const url = new URL(request.url)
  const target = url.pathname + url.search
  throw redirect(target === '/' ? '/sign-in' : `/sign-in?redirect=${encodeURIComponent(target)}`)
}

function redirectIfSignedIn() {
  if (getSession()) throw redirect('/')
  return null
}

function requireCustomer() {
  if (getCustomerSession()) return null
  throw redirect('/chat/sign-in')
}

function redirectIfCustomerSignedIn() {
  if (getCustomerSession()) throw redirect('/chat')
  return null
}

export const router = createBrowserRouter([
  {
    element: <RootLayout />,
    errorElement: <GeneralError />,
    children: [
      {
        element: <MainLayout />,
        loader: requireAgent,
        children: [
          { index: true, element: <Threads /> },
          { path: 'threads/:threadId', element: <ThreadDetail /> },
          { path: 'refunds', element: <Refunds /> },
        ],
      },
      { path: 'sign-in', element: <SignIn />, loader: redirectIfSignedIn },
      { path: 'chat', element: <Chat />, loader: requireCustomer },
      { path: 'chat/sign-in', element: <CustomerSignIn />, loader: redirectIfCustomerSignedIn },
      { path: '401', element: <UnauthorisedError /> },
      { path: '403', element: <ForbiddenError /> },
      { path: '404', element: <NotFoundError /> },
      { path: '500', element: <GeneralError /> },
      { path: '*', element: <NotFoundError /> },
    ],
  },
])
