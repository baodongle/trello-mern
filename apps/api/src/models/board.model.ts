import { z } from 'zod'
import { ObjectIdCompatible } from '../utils/common-schema'
import { BOARD_TYPES } from '../utils/constants'

export const BOARD_COLLECTION_NAME = 'boards'
export const BOARD_COLLECTION_SCHEMA = z.object({
  title: z
    .string()
    .min(3, 'Title must be at least 3 characters long')
    .max(50, 'Title must be at most 50 characters long')
    .trim(),
  slug: z.string().min(3).trim(),
  description: z.string().min(3).max(255),
  type: z.enum(BOARD_TYPES),
  columnOrderIds: z.array(ObjectIdCompatible).default([]),
  ownerIds: z.array(ObjectIdCompatible).default([]),
  memberIds: z.array(ObjectIdCompatible).default([]),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().nullable().default(null),
  _destroy: z.boolean().default(false),
})

export const CreateBoardSchema = BOARD_COLLECTION_SCHEMA.pick({
  title: true,
  description: true,
  type: true,
})

export const CreateBoardWithSlugSchema = BOARD_COLLECTION_SCHEMA.pick({
  title: true,
  description: true,
  type: true,
  slug: true,
})

export const UpdateBoardSchema = BOARD_COLLECTION_SCHEMA.pick({
  title: true,
  description: true,
  type: true,
  columnOrderIds: true,
}).partial()

export const MoveCardToDifferentColumnSchema = z.object({
  currentCardId: ObjectIdCompatible,
  prevColumnId: ObjectIdCompatible,
  prevCardOrderIds: z.array(ObjectIdCompatible).min(1),
  nextColumnId: ObjectIdCompatible,
  nextCardOrderIds: z.array(ObjectIdCompatible).min(1),
})

export type BoardSchema = z.infer<typeof BOARD_COLLECTION_SCHEMA>
export type CreateBoard = z.infer<typeof CreateBoardSchema>
export type CreateBoardWithSlug = z.infer<typeof CreateBoardWithSlugSchema>
export type UpdateBoard = z.infer<typeof UpdateBoardSchema>
export type MoveCardToDifferentColumn = z.infer<
  typeof MoveCardToDifferentColumnSchema
>
