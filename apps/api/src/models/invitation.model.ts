import { z } from 'zod'
import { ObjectIdCompatible } from '../utils/common-schema'
import { BOARD_INVITATION_STATUS } from '../utils/constants'

export const INVITATION_COLLECTION_NAME = 'invitations'
export const INVITATION_COLLECTION_SCHEMA = z.object({
  inviterId: ObjectIdCompatible,
  inviteeId: ObjectIdCompatible,
  boardInvitation: z.object({
    boardId: ObjectIdCompatible,
    status: z.enum(BOARD_INVITATION_STATUS),
  }),
  createdAt: z.date().default(() => new Date()),
  updatedAt: z.date().nullable().default(null),
  _destroy: z.boolean().default(false),
})

export const CreateNewBoardInvitationSchema = z.object({
  boardId: ObjectIdCompatible,
  inviteeEmail: z.email(),
})

export const CreateInvitationSchema = INVITATION_COLLECTION_SCHEMA.pick({
  inviterId: true,
  inviteeId: true,
  boardInvitation: true,
})

export const UpdateInvitationSchema = INVITATION_COLLECTION_SCHEMA.pick({
  boardInvitation: true,
})

export type InvitationSchema = z.infer<typeof INVITATION_COLLECTION_SCHEMA>
export type CreateNewBoardInvitation = z.input<
  typeof CreateNewBoardInvitationSchema
>
export type CreateInvitation = z.input<typeof CreateInvitationSchema>
export type UpdateInvitation = z.input<typeof UpdateInvitationSchema>
