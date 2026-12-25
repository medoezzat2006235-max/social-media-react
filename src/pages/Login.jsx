import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { signIn } from '../api/auth'
import { getErrorMessage } from '../api/client'
import AuthShell from '../components/AuthShell'
import { Spinner } from '../components/Feedback'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { loginSchema } from '../utils/validation'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(loginSchema), mode: 'onTouched' })

  const mutation = useMutation({
    mutationFn: signIn,
    onSuccess: (data) => {
      login(data.token)
      toast.success('Welcome back!')
      navigate(location.state?.from || '/', { replace: true })
    },
  })

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to see what people are posting"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:underline">
            Sign up
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4" noValidate>
        <FormField
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email}
          registration={register('email')}
        />
        <FormField
          label="Password"
          id="password"
          type="password"
          autoComplete="current-password"
          placeholder="Your password"
          error={errors.password}
          registration={register('password')}
        />

        {mutation.isError && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {getErrorMessage(mutation.error)}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={mutation.isPending}>
          {mutation.isPending && <Spinner className="h-4 w-4" />}
          {mutation.isPending ? 'Signing in...' : 'Login'}
        </button>
      </form>
    </AuthShell>
  )
}
