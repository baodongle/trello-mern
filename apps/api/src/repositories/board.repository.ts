import { omit } from 'lodash'
import { ObjectId, type WithId } from 'mongodb'
import { getDb } from '../config/mongodb'
import {
  BOARD_COLLECTION_NAME,
  BOARD_COLLECTION_SCHEMA,
  type BoardSchema,
  type CreateBoardWithSlug,
  type UpdateBoard,
} from '../models/board.model'
import { CARD_COLLECTION_NAME, type CardSchema } from '../models/card.model'
import {
  COLUMN_COLLECTION_NAME,
  type ColumnSchema,
} from '../models/column.model'

const INVALID_UPDATE_FIELDS = ['_id', 'createdAt']

class BoardRepository {
  createNew = async (data: CreateBoardWithSlug) => {
    const validData = this.validateBeforeCreate(data)

    return await getDb()
      .collection<BoardSchema>(BOARD_COLLECTION_NAME)
      .insertOne(validData)
  }

  getDetails = async (boardId: string) => {
    const result = await getDb()
      .collection<BoardSchema>(BOARD_COLLECTION_NAME)
      .aggregate<
        BoardSchema & {
          columns: WithId<ColumnSchema>[]
          cards: CardSchema[]
        }
      >([
        {
          $match: {
            _id: new ObjectId(boardId),
            _destroy: false,
          },
        },
        {
          $lookup: {
            from: COLUMN_COLLECTION_NAME,
            localField: '_id',
            foreignField: 'boardId',
            as: 'columns',
            pipeline: [
              {
                $match: {
                  _destroy: false,
                },
              },
            ],
          },
        },
        {
          $lookup: {
            from: CARD_COLLECTION_NAME,
            localField: '_id',
            foreignField: 'boardId',
            as: 'cards',
            pipeline: [
              {
                $match: {
                  _destroy: false,
                },
              },
            ],
          },
        },
      ])
      .toArray()

    return result[0] || null
  }

  pushColumnOrderIds = async (column: WithId<ColumnSchema>) => {
    return await getDb()
      .collection<BoardSchema>(BOARD_COLLECTION_NAME)
      .findOneAndUpdate(
        { _id: column.boardId },
        { $push: { columnOrderIds: column._id } },
        { returnDocument: 'after' },
      )
  }

  update = async (boardId: string | ObjectId, data: UpdateBoard) => {
    const updateData = {
      ...omit(data, INVALID_UPDATE_FIELDS),
      updatedAt: new Date(),
    }

    return await getDb()
      .collection<BoardSchema>(BOARD_COLLECTION_NAME)
      .findOneAndUpdate(
        { _id: new ObjectId(boardId), _destroy: false },
        { $set: updateData },
        { returnDocument: 'after' },
      )
  }

  pullColumnOrderIds = async (column: WithId<ColumnSchema>) => {
    return await getDb()
      .collection<BoardSchema>(BOARD_COLLECTION_NAME)
      .findOneAndUpdate(
        { _id: column.boardId },
        { $pull: { columnOrderIds: column._id } },
        { returnDocument: 'after' },
      )
  }

  private validateBeforeCreate = (data: CreateBoardWithSlug) => {
    return BOARD_COLLECTION_SCHEMA.parse(data)
  }
}

export const boardRepository = new BoardRepository()
