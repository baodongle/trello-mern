import { ObjectId } from 'mongodb'
import { z } from 'zod'

export const ObjectIdCompatible = z
  .string()
  .refine((val) => ObjectId.isValid(val), { error: 'Invalid ObjectId' })
  .transform((val) => new ObjectId(val))
