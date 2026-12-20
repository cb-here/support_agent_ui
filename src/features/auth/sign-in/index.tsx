import { useNavigate, useSearchParams } from 'react-router'
import { toast } from 'sonner'
import { safeRedirect } from '@/lib/session'
import { useAuth } from '@/context/auth-provider'
import type { LoginInput } from '../types'
import { AuthLayout } from '../auth-layout'
import { SignInForm } from './components/sign-in-form'

export function SignIn() {
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()
  const { signIn } = useAuth()

  const handleSignIn = async (data: LoginInput) => {
    const user = await signIn(data)
    toast.success(`Welcome back, ${user.name}!`)
    navigate(safeRedirect(searchParams.get('redirect')), { replace: true })
  }

  return (
    <AuthLayout
      title='Sign in'
      description='Enter your email and password to open the support dashboard.'
    >
      <SignInForm onSignIn={handleSignIn} />
    </AuthLayout>
  )
}
