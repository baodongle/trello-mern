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
}

export const boardController = new BoardController()
