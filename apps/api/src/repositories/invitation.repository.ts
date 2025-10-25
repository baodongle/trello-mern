import { omit } from 'lodash'
import { ObjectId } from 'mongodb'
import { getDb } from '../config/mongodb'
import { BOARD_COLLECTION_NAME, type BoardSchema } from '../models/board.model'
import {
  type CreateInvitation,
  INVITATION_COLLECTION_NAME,
  INVITATION_COLLECTION_SCHEMA,
  type InvitationSchema,
  type UpdateInvitation,
} from '../models/invitation.model'
import { USER_COLLECTION_NAME, type UserSchema } from '../models/user.model'

const INVALID_UPDATE_FIELDS = [
  '_id',
  'inviterId',
  'inviteeId',
  'type',
  'createdAt',
]

class InvitationRepository {
  createNewBoardInvitation = async (data: CreateInvitation) => {
    const validData = this.validateBeforeCreate(data)

    return this.getCollection().insertOne(validData)
  }

  findOneById = async (invitationId: string | ObjectId) => {
    return this.getCollection().findOne({ _id: new ObjectId(invitationId) })
  }

  update = async (invitationId: string, data: UpdateInvitation) => {
    const updateData = {
      ...omit(data, INVALID_UPDATE_FIELDS),
      boardInvitation: {
        ...data.boardInvitation,
        boardId: new ObjectId(data.boardInvitation.boardId),
      },
      updatedAt: new Date(),
    }

    return this.getCollection().findOneAndUpdate(
      { _id: new ObjectId(invitationId), _destroy: false },
      { $set: updateData },
      { returnDocument: 'after' },
    )
  }

  findByUser = async (userId: string | ObjectId) => {
    return await this.getCollection()
      .aggregate<
        InvitationSchema & {
          board: BoardSchema[]
          inviter: Omit<UserSchema, 'password' | 'verifyToken'>[]
          invitee: Omit<UserSchema, 'password' | 'verifyToken'>[]
        }
      >([
        {
          $match: {
            $and: [{ inviteeId: new ObjectId(userId) }, { _destroy: false }],
          },
        },
        {
          $lookup: {
            from: USER_COLLECTION_NAME,
            localField: 'inviterId',
            foreignField: '_id',
            as: 'inviter',
            pipeline: [
              { $match: { _destroy: false } },
              { $project: { password: 0, verifyToken: 0 } },
            ],
          },
        },
        {
          $lookup: {
            from: USER_COLLECTION_NAME,
            localField: 'inviteeId',
            foreignField: '_id',
            as: 'invitee',
            pipeline: [
              { $match: { _destroy: false } },
              { $project: { password: 0, verifyToken: 0 } },
            ],
          },
        },
        {
          $lookup: {
            from: BOARD_COLLECTION_NAME,
            localField: 'boardInvitation.boardId',
            foreignField: '_id',
            as: 'board',
            pipeline: [{ $match: { _destroy: false } }],
          },
        },
      ])
      .toArray()
  }

  private getCollection = () => {
    return getDb().collection<InvitationSchema>(INVITATION_COLLECTION_NAME)
  }

  private validateBeforeCreate = (data: CreateInvitation) => {
    return INVITATION_COLLECTION_SCHEMA.parse(data)
  }
}

export const invitationRepository = new InvitationRepository()
