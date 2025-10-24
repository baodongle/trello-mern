import { z } from 'zod'
import { createEnv } from '@t3-oss/env-core'

export const env = createEnv({
  server: {
    NODE_ENV: z.string(),
    MONGODB_URI: z
      .string()
      .refine(
        (val) =>
          val.startsWith('mongodb://') || val.startsWith('mongodb+srv://'),
      ),
    DATABASE_NAME: z.string().min(1),
    HOST: z.string().min(1),
    PORT: z.coerce.number(),

    BREVO_API_KEY: z.string().min(1),
    ADMIN_EMAIL_ADDRESS: z.string().min(1),
    ADMIN_EMAIL_NAME: z.string().min(1),

    ACCESS_JWT_SECRET: z
      .string()
      .min(32, 'ACCESS_JWT_SECRET must be at least 32 characters'),
    REFRESH_JWT_SECRET: z
      .string()
      .min(32, 'REFRESH_JWT_SECRET must be at least 32 characters'),

    CLOUDINARY_CLOUD_NAME: z.string(),
    CLOUDINARY_API_KEY: z.string(),
    CLOUDINARY_API_SECRET: z.string(),
  },
  runtimeEnv: process.env,
})
