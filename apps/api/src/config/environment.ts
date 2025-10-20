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
  },
  runtimeEnv: process.env,
})
