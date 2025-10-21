import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { boardService } from '../services/board.service'

class BoardController {
  createNew: RequestHandler = async (req, res, next) => {
    try {
      const createdBoard = await boardService.createNew(req.body)

      res.status(StatusCodes.CREATED).json(createdBoard)
    } catch (error) {
      next(error)
    }
  }

  getDetails: RequestHandler = async (req, res, next) => {
    try {
      const boardId = req.params.id
      const board = await boardService.getDetails(boardId)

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
}

export const boardController = new BoardController()
