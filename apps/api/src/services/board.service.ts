import { StatusCodes } from 'http-status-codes'
import { cloneDeep, omit } from 'lodash'
import type { WithId } from 'mongodb'
import slug from 'slug'
import { getDb } from '../config/mongodb'
import type {
  BoardSchema,
  CreateBoard,
  CreateBoardWithSlug,
  MoveCardToDifferentColumn,
  UpdateBoard,
} from '../models/board.model'
import type { CardSchema } from '../models/card.model'
import type { ColumnSchema } from '../models/column.model'
import { boardRepository } from '../repositories/board.repository'
import { cardRepository } from '../repositories/card.repository'
import { columnRepository } from '../repositories/column.repository'
import ApiError from '../utils/api-error'
import { DEFAULT_PAGE, DEFAULT_PAGE_SIZE } from '../utils/constants'

class BoardService {
  createNew = (userId: string, body: CreateBoard) => {
    const newBoard: CreateBoardWithSlug = {
      ...body,
      slug: slug(body.title),
    }

    return boardRepository.createNew(userId, newBoard)
  }

  getDetails = async (userId: string, boardId: string) => {
    const board = await boardRepository.getDetails(userId, boardId)

    if (!board) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Board not found!')
    }

    const resBoard: BoardSchema & {
      columns: (WithId<ColumnSchema> & { cards?: CardSchema[] })[]
      cards: CardSchema[]
    } = cloneDeep(board)

    resBoard.columns.forEach((column) => {
      column.cards = resBoard.cards.filter((card) =>
        card.columnId.equals(column._id),
      )
    })

    return omit(resBoard, ['cards'])
  }

  update = async (boardId: string, data: UpdateBoard) => {
    const updatedBoard = await boardRepository.update(boardId, data)

    if (!updatedBoard) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Board not found!')
    }

    return updatedBoard
  }

  moveCardToDifferentColumn = async (data: MoveCardToDifferentColumn) => {
    const session = getDb().client.startSession()

    try {
      await session.withTransaction(async () => {
        await columnRepository.update(data.prevColumnId, {
          cardOrderIds: data.prevCardOrderIds,
        })
        await columnRepository.update(data.nextColumnId, {
          cardOrderIds: data.nextCardOrderIds,
        })
        await cardRepository.update(data.currentCardId, {
          columnId: data.nextColumnId,
        })
      })
    } finally {
      await session.endSession()
    }
  }

  getBoards = async (
    userId: string,
    page?: number,
    limit?: number,
    queryFilters?: Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
  ) => {
    return await boardRepository.getBoards(
      userId,
      page || DEFAULT_PAGE,
      limit || DEFAULT_PAGE_SIZE,
      queryFilters,
    )
  }
}

export const boardService = new BoardService()
