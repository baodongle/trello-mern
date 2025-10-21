import { omit } from 'lodash'
import { ObjectId } from 'mongodb'
import { getDb } from '../config/mongodb'
import {
  CARD_COLLECTION_NAME,
  CARD_COLLECTION_SCHEMA,
  type CardSchema,
  type CreateCard,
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

    return await getDb()
      .collection<CardSchema>(CARD_COLLECTION_NAME)
      .insertOne(newCardToAdd)
  }

  findOneById = async (cardId: ObjectId) => {
    return await getDb()
      .collection<CardSchema>(CARD_COLLECTION_NAME)
      .findOne({ _id: cardId })
  }

  update = async (cardId: string | ObjectId, data: UpdateCard) => {
    const updateData = {
      ...omit(data, INVALID_UPDATE_FIELDS),
      updatedAt: new Date(),
    }

    return await getDb()
      .collection<CardSchema>(CARD_COLLECTION_NAME)
      .findOneAndUpdate(
        { _id: new ObjectId(cardId), _destroy: false },
        { $set: updateData },
        { returnDocument: 'after' },
      )
  }

  deleteManyByColumnId = async (columnId: string | ObjectId) => {
    return await getDb()
      .collection<CardSchema>(CARD_COLLECTION_NAME)
      .deleteMany({ columnId: new ObjectId(columnId) })
  }

  private validateBeforeCreate = (data: CreateCard) => {
    return CARD_COLLECTION_SCHEMA.parse(data)
  }
}

export const cardRepository = new CardRepository()
