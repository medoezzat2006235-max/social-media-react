import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { Link, useNavigate } from 'react-router-dom'
import { signUp } from '../api/auth'
import { getErrorMessage } from '../api/client'
import AuthShell from '../components/AuthShell'
import { Spinner } from '../components/Feedback'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { registerSchema } from '../utils/validation'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ resolver: zodResolver(registerSchema), mode: 'onTouched' })

  const mutation = useMutation({
    mutationFn: signUp,
    onSuccess: (data) => {
      toast.success('Account created successfully!')
      // The API returns a token on sign-up, so the user is signed in directly
      if (data?.token) {
        login(data.token)
        navigate('/', { replace: true })
      } else {
        navigate('/login', { replace: true })
      }
    },
  })

  return (
    <AuthShell
      title="Create your account"
      subtitle="Join Route Posts and start sharing"
      footer={
        <>
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:underline">
            Login
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="space-y-4" noValidate>
        <FormField
          label="Full name"
          id="name"
          autoComplete="name"
          placeholder="Mohamed Ezzat Saeed"
          error={errors.name}
          registration={register('name')}
        />
        <FormField
          label="Username"
          id="username"
          autoComplete="username"
          placeholder="mohamed_ezzat"
          error={errors.username}
          registration={register('username')}
        />
        <FormField
          label="Email"
          id="email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          error={errors.email}
          registration={register('email')}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <FormField
            label="Date of birth"
            id="dateOfBirth"
            type="date"
            error={errors.dateOfBirth}
            registration={register('dateOfBirth')}
          />
          <div>
            <label htmlFor="gender" className="label">
              Gender
            </label>
            <select
              id="gender"
              className={`input ${errors.gender ? 'input-error' : ''}`}
              defaultValue=""
              {...register('gender')}
            >
              <option value="" disabled>
                Select gender
              </option>
              <option value="male">Male</option>
              <option value="female">Female</option>
            </select>
            {errors.gender && <p className="field-error">{errors.gender.message}</p>}
          </div>
        </div>

        <FormField
          label="Password"
          id="password"
          type="password"
          autoComplete="new-password"
          placeholder="At least 8 characters"
          error={errors.password}
          registration={register('password')}
        />
        <FormField
          label="Confirm password"
          id="rePassword"
          type="password"
          autoComplete="new-password"
          placeholder="Repeat your password"
          error={errors.rePassword}
          registration={register('rePassword')}
        />

        {mutation.isError && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {getErrorMessage(mutation.error)}
          </p>
        )}

        <button type="submit" className="btn-primary w-full" disabled={mutation.isPending}>
          {mutation.isPending && <Spinner className="h-4 w-4" />}
          {mutation.isPending ? 'Creating account...' : 'Sign up'}
        </button>
      </form>
    </AuthShell>
  )
}
