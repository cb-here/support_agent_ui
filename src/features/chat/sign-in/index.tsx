import { useNavigate } from 'react-router'
import { saveCustomerSession, getCustomerSession } from '@/lib/session'
import type { LoginInput } from '@/features/auth/types'
import { AuthLayout } from '@/features/auth/auth-layout'
import { SignInForm } from '@/features/auth/sign-in/components/sign-in-form'
import { customerLogin } from '../api'

export function CustomerSignIn() {
  const navigate = useNavigate()

  const handleSignIn = async (data: LoginInput) => {
    const email = data.email.trim().toLowerCase()
    const { access_token } = await customerLogin({ email, password: data.password })
    saveCustomerSession({ token: access_token, email })
    if (!getCustomerSession()) throw new Error('Invalid session token')
    navigate('/chat', { replace: true })
  }

  return (
    <AuthLayout
      title='Sign in'
      description='Sign in to chat with our support assistant about your orders.'
      showPreview={false}
    >
      <SignInForm onSignIn={handleSignIn} />
    </AuthLayout>
  )
}
