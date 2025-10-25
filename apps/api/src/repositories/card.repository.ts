import { omit } from 'lodash'
import { type Document, ObjectId } from 'mongodb'
import { getDb } from '../config/mongodb'
import {
  CARD_COLLECTION_NAME,
  CARD_COLLECTION_SCHEMA,
  type CardSchema,
  type Comment,
  type CreateCard,
  type IncomingMember,
  type UpdateCard,
} from '../models/card.model'

const INVALID_UPDATE_FIELDS = ['_id', 'boardId', 'createdAt']

class CardRepository {
  createNew = async (data: CreateCard) => {
    const validData = this.validateBeforeCreate(data)
    const newCardToAdd = {
      ...validData,
      boardId: new ObjectId(validData.boardId),
      columnId: new ObjectId(validData.columnId),
    }

    return this.getCollection().insertOne(newCardToAdd)
  }

  findOneById = async (cardId: ObjectId) =>
    this.getCollection().findOne({ _id: cardId })

  update = async (cardId: string, data: UpdateCard) => {
    const updateData = {
      ...omit(data, INVALID_UPDATE_FIELDS),
      columnId: data.columnId ? new ObjectId(data.columnId) : undefined,
      updatedAt: new Date(),
    }

    return this.getCollection().findOneAndUpdate(
      { _id: new ObjectId(cardId), _destroy: false },
      { $set: updateData },
      { returnDocument: 'after' },
    )
  }

  deleteManyByColumnId = async (columnId: string | ObjectId) => {
    return this.getCollection().deleteMany({ columnId: new ObjectId(columnId) })
  }

  unshiftNewComment = async (
    cardId: string | ObjectId,
    commentData: Comment,
  ) => {
    return await this.getCollection().findOneAndUpdate(
      { _id: new ObjectId(cardId) },
      { $push: { comments: { $each: [commentData], $position: 0 } } },
      { returnDocument: 'after' },
    )
  }

  updateMembers = async (
    cardId: string | ObjectId,
    incomingMember: IncomingMember,
  ) => {
    const updateCondition: Document =
      incomingMember.action === 'add'
        ? { $push: { memberIds: new ObjectId(incomingMember.userId) } }
        : { $pull: { memberIds: new ObjectId(incomingMember.userId) } }

    return await this.getCollection().findOneAndUpdate(
      { _id: new ObjectId(cardId) },
      updateCondition,
      { returnDocument: 'after' },
    )
  }

  private getCollection = () =>
    getDb().collection<CardSchema>(CARD_COLLECTION_NAME)

  private validateBeforeCreate = (data: CreateCard) => {
    return CARD_COLLECTION_SCHEMA.parse(data)
  }
}

export const cardRepository = new CardRepository()
