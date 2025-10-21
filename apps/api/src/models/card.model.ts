import { z } from 'zod'
import { ObjectIdCompatible } from '../utils/common-schema'

export const CARD_COLLECTION_NAME = 'cards'
export const CARD_COLLECTION_SCHEMA = z.object({
  boardId: ObjectIdCompatible,
  columnId: ObjectIdCompatible,
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters long')
    .max(50, 'Title must be at most 50 characters long')
    .trim(),
  description: z.string().optional(),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().nullable().default(null),
  _destroy: z.boolean().default(false),
})

export const CreateCardSchema = CARD_COLLECTION_SCHEMA.pick({
  boardId: true,
  columnId: true,
  title: true,
})

export const UpdateCardSchema = CARD_COLLECTION_SCHEMA.pick({
  columnId: true,
  title: true,
  description: true,
}).partial()

export type CardSchema = z.infer<typeof CARD_COLLECTION_SCHEMA>
export type CreateCard = z.infer<typeof CreateCardSchema>
export type UpdateCard = z.infer<typeof UpdateCardSchema>
