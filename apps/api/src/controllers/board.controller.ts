import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { boardService } from '../services/board.service'

class BoardController {
  createNew: RequestHandler = async (req, res, next) => {
    try {
      const { _id: userId } = req.jwtDecoded
      const createdBoard = await boardService.createNew(userId, req.body)

      res.status(StatusCodes.CREATED).json(createdBoard)
    } catch (error) {
      next(error)
    }
  }

  getDetails: RequestHandler = async (req, res, next) => {
    try {
      const { _id: userId } = req.jwtDecoded
      const boardId = req.params.id
      const board = await boardService.getDetails(userId, boardId)

      res.status(StatusCodes.OK).json(board)
    } catch (error) {
      next(error)
    }
  }

  update: RequestHandler = async (req, res, next) => {
    try {
      const boardId = req.params.id
      const updatedBoard = await boardService.update(boardId, req.body)

      res.status(StatusCodes.OK).json(updatedBoard)
    } catch (error) {
      next(error)
    }
  }

  moveCardToDifferentColumn: RequestHandler = async (req, res, next) => {
    try {
      await boardService.moveCardToDifferentColumn(req.body)
      res.status(StatusCodes.OK).json()
    } catch (error) {
      next(error)
    }
  }

  getBoards: RequestHandler = async (req, res, next) => {
    try {
      const { _id: userId } = req.jwtDecoded
      const { page, limit, q: queryFilters } = req.query
      const result = await boardService.getBoards(
        userId,
        Number(page),
        Number(limit),
        queryFilters as Record<string, any>, // eslint-disable-line @typescript-eslint/no-explicit-any
      )

      res.status(StatusCodes.OK).json(result)
    } catch (error) {
      next(error)
    }
  }
}

export const boardController = new BoardController()
