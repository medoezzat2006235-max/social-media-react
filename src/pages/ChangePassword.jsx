import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import toast from 'react-hot-toast'
import { changePassword } from '../api/auth'
import { getErrorMessage } from '../api/client'
import { Spinner } from '../components/Feedback'
import FormField from '../components/FormField'
import { useAuth } from '../context/AuthContext'
import { changePasswordSchema } from '../utils/validation'

export default function ChangePassword() {
  const { login } = useAuth()

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({ resolver: zodResolver(changePasswordSchema), mode: 'onTouched' })

  const mutation = useMutation({
    mutationFn: changePassword,
    onSuccess: (data) => {
      // The API rotates the token after a password change, so store the new one
      if (data?.token) login(data.token)
      toast.success('Password changed successfully')
      reset()
    },
  })

  return (
    <section className="card p-6">
      <h1 className="text-xl font-bold text-slate-900">Change password</h1>
      <p className="mt-1 text-sm text-slate-500">
        Use at least 8 characters with uppercase, lowercase, a number and a special character.
      </p>

      <form onSubmit={handleSubmit((values) => mutation.mutate(values))} className="mt-6 space-y-4" noValidate>
        <FormField
          label="Current password"
          id="password"
          type="password"
          autoComplete="current-password"
          error={errors.password}
          registration={register('password')}
        />
        <FormField
          label="New password"
          id="newPassword"
          type="password"
          autoComplete="new-password"
          error={errors.newPassword}
          registration={register('newPassword')}
        />
        <FormField
          label="Confirm new password"
          id="confirmPassword"
          type="password"
          autoComplete="new-password"
          error={errors.confirmPassword}
          registration={register('confirmPassword')}
        />

        {mutation.isError && (
          <p className="rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700" role="alert">
            {getErrorMessage(mutation.error)}
          </p>
        )}

        <button type="submit" className="btn-primary" disabled={mutation.isPending}>
          {mutation.isPending && <Spinner className="h-4 w-4" />}
          {mutation.isPending ? 'Saving...' : 'Update password'}
        </button>
      </form>
    </section>
  )
}
