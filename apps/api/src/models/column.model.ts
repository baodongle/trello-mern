import { z } from 'zod'
import { ObjectIdCompatible } from '../utils/common-schema'

export const COLUMN_COLLECTION_NAME = 'columns'
export const COLUMN_COLLECTION_SCHEMA = z.object({
  boardId: ObjectIdCompatible,
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters long')
    .max(50, 'Title must be at most 50 characters long')
    .trim(),
  cardOrderIds: z.array(ObjectIdCompatible).default([]),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().nullable().default(null),
  _destroy: z.boolean().default(false),
})

export const CreateColumnSchema = COLUMN_COLLECTION_SCHEMA.pick({
  boardId: true,
  title: true,
})

export const UpdateColumnSchema = COLUMN_COLLECTION_SCHEMA.pick({
  title: true,
  cardOrderIds: true,
}).partial()

export const DeleteColumnSchema = z.object({
  id: ObjectIdCompatible,
})

export type ColumnSchema = z.infer<typeof COLUMN_COLLECTION_SCHEMA>
export type CreateColumn = z.infer<typeof CreateColumnSchema>
export type UpdateColumn = z.infer<typeof UpdateColumnSchema>
export type DeleteColumn = z.infer<typeof DeleteColumnSchema>
