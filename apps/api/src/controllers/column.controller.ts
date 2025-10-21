import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { columnService } from '../services/column.service'

class ColumnController {
  createNew: RequestHandler = async (req, res, next) => {
    try {
      const createdColumn = await columnService.createNew(req.body)

      res.status(StatusCodes.CREATED).json(createdColumn)
    } catch (error) {
      next(error)
    }
  }
}

export const columnController = new ColumnController()
