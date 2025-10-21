import { ObjectId } from 'mongodb'
import { getDb } from '../config/mongodb'
import {
  CARD_COLLECTION_NAME,
  CARD_COLLECTION_SCHEMA,
  type CardSchema,
  type CreateCard,
} from '../models/card.model'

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

  private validateBeforeCreate = (data: CreateCard) => {
    return CARD_COLLECTION_SCHEMA.parse(data)
  }
}

export const cardRepository = new CardRepository()
