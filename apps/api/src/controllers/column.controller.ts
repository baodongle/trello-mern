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

  update: RequestHandler = async (req, res, next) => {
    try {
      const columnId = req.params.id
      const updatedColumn = await columnService.update(columnId, req.body)

      res.status(StatusCodes.OK).json(updatedColumn)
    } catch (error) {
      next(error)
    }
  }

  deleteItem: RequestHandler = async (req, res, next) => {
    try {
      const columnId = req.params.id

      await columnService.deleteItem(columnId)
      res.status(StatusCodes.OK).json()
    } catch (error) {
      next(error)
    }
  }
}

export const columnController = new ColumnController()
