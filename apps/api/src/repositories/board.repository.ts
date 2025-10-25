import { omit } from 'lodash'
import { type Document, ObjectId, type WithId } from 'mongodb'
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

  getBoards = async (
    userId: string,
    page: number,
    limit: number,
    queryFilters?: Document,
  ) => {
    const queryConditions: Document[] = [
      // Exclude deleted boards
      { _destroy: false },
      // Boards where the user is the owner or a member
      {
        $or: [
          { ownerIds: { $all: [new ObjectId(userId)] } },
          { memberIds: { $all: [new ObjectId(userId)] } },
        ],
      },
    ]

    if (queryFilters) {
      Object.keys(queryFilters).forEach((key) => {
        // case-sensitive
        // queryConditions.push({ [key]: { $regex: queryFilters[key] } })

        // case-insensitive
        queryConditions.push({
          [key]: { $regex: new RegExp(queryFilters[key], 'i') },
        })
      })
    }

    const query = await getDb()
      .collection<BoardSchema>(BOARD_COLLECTION_NAME)
      .aggregate(
        [
          { $match: { $and: queryConditions } },
          { $sort: { title: 1 } }, // Sort by title in ascending order
          {
            // Use $facet to group the results
            $facet: {
              queryBoards: [
                { $skip: this.pagingSkipValue(page, limit) },
                { $limit: limit },
              ],
              queryTotalBoards: [{ $count: 'totalBoards' }],
            },
          },
        ],
        {
          collation: { locale: 'en' }, // Use English collation for case-insensitive matching
        },
      )
      .toArray()
    const result = query[0] || { queryBoards: [], queryTotalBoards: [] }

    return {
      boards: result.queryBoards,
      totalBoards: result.queryTotalBoards[0]?.totalBoards || 0, // eslint-disable-line @typescript-eslint/no-unsafe-member-access
    }
  }

  private validateBeforeCreate = (data: CreateBoardWithSlug) => {
    return BOARD_COLLECTION_SCHEMA.parse(data)
  }

  private pagingSkipValue = (page: number, limit: number) => {
    if (!page || !limit || page < 0 || limit < 0) {
      return 0
    }

    return (page - 1) * limit
  }
}

export const boardRepository = new BoardRepository()
