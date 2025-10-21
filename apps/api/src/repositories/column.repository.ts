import { omit } from 'lodash'
import { ObjectId, type WithId } from 'mongodb'
import { getDb } from '../config/mongodb'
import type { CardSchema } from '../models/card.model'
import {
  COLUMN_COLLECTION_NAME,
  COLUMN_COLLECTION_SCHEMA,
  type ColumnSchema,
  type CreateColumn,
  type UpdateColumn,
} from '../models/column.model'

const INVALID_UPDATE_FIELDS = ['_id', 'boardId', 'createdAt']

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

  findOneById = async (columnId: string | ObjectId) => {
    return await getDb()
      .collection<ColumnSchema>(COLUMN_COLLECTION_NAME)
      .findOne({ _id: new ObjectId(columnId) })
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

  update = async (columnId: string | ObjectId, data: UpdateColumn) => {
    const updateData = {
      ...omit(data, INVALID_UPDATE_FIELDS),
      updatedAt: new Date(),
    }

    return await getDb()
      .collection<ColumnSchema>(COLUMN_COLLECTION_NAME)
      .findOneAndUpdate(
        { _id: new ObjectId(columnId), _destroy: false },
        { $set: updateData },
        { returnDocument: 'after' },
      )
  }

  deleteOneById = async (columnId: string | ObjectId) => {
    return await getDb()
      .collection<ColumnSchema>(COLUMN_COLLECTION_NAME)
      .deleteOne({ _id: new ObjectId(columnId) })
  }

  private validateBeforeCreate = (data: CreateColumn) => {
    return COLUMN_COLLECTION_SCHEMA.parse(data)
  }
}

export const columnRepository = new ColumnRepository()
