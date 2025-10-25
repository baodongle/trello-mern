import type { WithId } from 'mongodb'
import { z } from 'zod'

const USER_ROLES = ['client', 'admin'] as const
const PASSWORD_REGEX = /^(?=.*[a-z])(?=.*\d)[A-Z\d\W]{8,256}$/i
const PASSWORD_MESSAGE =
  'Password must include at least 1 letter, a number, and at least 8 characters.'

export const USER_COLLECTION_NAME = 'users'
export const USER_COLLECTION_SCHEMA = z.object({
  email: z.email('Email is invalid. (example@abc.com)'),
  password: z.string().min(1),
  displayName: z.string().trim().min(3).max(255),
  avatar: z.url().nullable().default(null),
  role: z.enum(USER_ROLES).default('client'),
  isActive: z.boolean().default(false),
  verifyToken: z.string().nullable(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().nullable().default(null),
  _destroy: z.boolean().default(false),
})

export const CreateUserSchema = USER_COLLECTION_SCHEMA.pick({
  email: true,
}).extend({
  password: z.string().regex(PASSWORD_REGEX, PASSWORD_MESSAGE),
})

export const VerifyAccountSchema = USER_COLLECTION_SCHEMA.pick({
  email: true,
}).extend({
  token: z.string(),
})

export const LoginSchema = USER_COLLECTION_SCHEMA.pick({
  email: true,
}).extend({
  password: z.string().regex(PASSWORD_REGEX, PASSWORD_MESSAGE),
})

export const UpdateUserSchema = USER_COLLECTION_SCHEMA.pick({
  displayName: true,
})
  .extend({
    currentPassword: z
      .string()
      .regex(PASSWORD_REGEX, `Current password: ${PASSWORD_MESSAGE}`),
    newPassword: z
      .string()
      .regex(PASSWORD_REGEX, `New password: ${PASSWORD_MESSAGE}`),
  })
  .partial()

export type UserSchema = z.infer<typeof USER_COLLECTION_SCHEMA>
export type CreateUser = z.infer<typeof CreateUserSchema>
export type VerifyAccount = z.infer<typeof VerifyAccountSchema>
export type Login = z.infer<typeof LoginSchema>
export type UpdateUser = z.infer<typeof UpdateUserSchema>

export type UserInfo = WithId<{
  email: string
}>
