import { ObjectId, type WithId } from 'mongodb'
import { getDb } from '../config/mongodb'
import type { CardSchema } from '../models/card.model'
import {
  COLUMN_COLLECTION_NAME,
  COLUMN_COLLECTION_SCHEMA,
  type ColumnSchema,
  type CreateColumn,
} from '../models/column.model'

class ColumnRepository {
  createNew = async (data: CreateColumn) => {
    const validData = this.validateBeforeCreate(data)
    const newColumnToAdd = {
      ...validData,
      boardId: new ObjectId(validData.boardId),
    }

    return await getDb()
      .collection<ColumnSchema>(COLUMN_COLLECTION_NAME)
      .insertOne(newColumnToAdd)
  }

  findOneById = async (columnId: ObjectId) => {
    return await getDb()
      .collection<ColumnSchema>(COLUMN_COLLECTION_NAME)
      .findOne({ _id: columnId })
  }

  pushCardOrderIds = async (card: WithId<CardSchema>) => {
    return await getDb()
      .collection<ColumnSchema>(COLUMN_COLLECTION_NAME)
      .findOneAndUpdate(
        { _id: card.columnId },
        { $push: { cardOrderIds: card._id } },
        { returnDocument: 'after' },
      )
  }

  private validateBeforeCreate = (data: CreateColumn) => {
    return COLUMN_COLLECTION_SCHEMA.parse(data)
  }
}

export const columnRepository = new ColumnRepository()
