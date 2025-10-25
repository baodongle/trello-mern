import { z } from 'zod'
import { ObjectIdCompatible } from '../utils/common-schema'
import { CARD_MEMBER_ACTIONS } from '../utils/constants'

export const CommentSchema = z.object({
  userId: ObjectIdCompatible,
  userEmail: z.email('Email is invalid. (example@abc.com)'),
  userAvatar: z.string(),
  userDisplayName: z.string(),
  content: z.string(),
  commentedAt: z.date(),
})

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
  cover: z.string().nullable().default(null),
  memberIds: z.array(ObjectIdCompatible).default([]),
  comments: z.array(CommentSchema).default([]),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().nullable().default(null),
  _destroy: z.boolean().default(false),
})

export const CreateCardSchema = CARD_COLLECTION_SCHEMA.pick({
  boardId: true,
  columnId: true,
  title: true,
})

export const IncomingMemberSchema = z.object({
  userId: ObjectIdCompatible,
  action: z.enum(CARD_MEMBER_ACTIONS),
})

export const UpdateCardSchema = CARD_COLLECTION_SCHEMA.pick({
  columnId: true,
  title: true,
  description: true,
  cover: true,
})
  .extend({
    comment: CommentSchema,
    incomingMember: IncomingMemberSchema,
  })
  .partial()

export type Comment = z.infer<typeof CommentSchema>
export type CardSchema = z.infer<typeof CARD_COLLECTION_SCHEMA>
export type CreateCard = z.infer<typeof CreateCardSchema>
export type IncomingMember = z.infer<typeof IncomingMemberSchema>
export type UpdateCard = z.infer<typeof UpdateCardSchema>
