import { useSearchParams } from 'react-router'
import { AuthLayout } from '../auth-layout'
import { SignInForm } from './components/sign-in-form'

export function SignIn() {
  const [searchParams] = useSearchParams()

  return (
    <AuthLayout
      title='Sign in'
      description='Enter your email and password to open the support dashboard.'
    >
      <SignInForm redirectTo={searchParams.get('redirect')} />
    </AuthLayout>
  )
}
