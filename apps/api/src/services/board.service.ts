import { StatusCodes } from 'http-status-codes'
import { cloneDeep, omit } from 'lodash'
import type { WithId } from 'mongodb'
import slug from 'slug'
import type {
  BoardSchema,
  CreateBoard,
  CreateBoardWithSlug,
  UpdateBoard,
} from '../models/board.model'
import type { CardSchema } from '../models/card.model'
import type { ColumnSchema } from '../models/column.model'
import { boardRepository } from '../repositories/board.repository'
import ApiError from '../utils/api-error'

class BoardService {
  createNew = (body: CreateBoard) => {
    const newBoard: CreateBoardWithSlug = {
      ...body,
      slug: slug(body.title),
    }

    return boardRepository.createNew(newBoard)
  }

  getDetails = async (boardId: string) => {
    const board = await boardRepository.getDetails(boardId)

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
}

export const boardService = new BoardService()
