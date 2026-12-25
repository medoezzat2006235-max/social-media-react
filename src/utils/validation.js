import { z } from 'zod'

const passwordRule = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain an uppercase letter')
  .regex(/[a-z]/, 'Password must contain a lowercase letter')
  .regex(/[0-9]/, 'Password must contain a number')
  .regex(/[^A-Za-z0-9]/, 'Password must contain a special character')

export const loginSchema = z.object({
  email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
  password: z.string().min(1, 'Password is required'),
})

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, 'Name must be at least 2 characters'),
    username: z
      .string()
      .trim()
      .regex(/^[a-z0-9_]{3,30}$/, 'Use 3-30 lowercase letters, numbers or underscores'),
    email: z.string().trim().min(1, 'Email is required').email('Enter a valid email'),
    dateOfBirth: z
      .string()
      .min(1, 'Date of birth is required')
      .refine((value) => new Date(value) < new Date(), 'Date of birth must be in the past'),
    gender: z.enum(['male', 'female'], { message: 'Select your gender' }),
    password: passwordRule,
    rePassword: z.string().min(1, 'Confirm your password'),
  })
  .refine((values) => values.password === values.rePassword, {
    path: ['rePassword'],
    message: 'Passwords do not match',
  })

export const changePasswordSchema = z
  .object({
    password: z.string().min(1, 'Current password is required'),
    newPassword: passwordRule,
    confirmPassword: z.string().min(1, 'Confirm your new password'),
  })
  .refine((values) => values.newPassword === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  })
  .refine((values) => values.newPassword !== values.password, {
    path: ['newPassword'],
    message: 'New password must be different from the current one',
  })
