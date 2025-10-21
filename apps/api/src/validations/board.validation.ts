import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { fromError } from 'zod-validation-error'
import {
  CreateBoardSchema,
  MoveCardToDifferentColumnSchema,
  UpdateBoardSchema,
} from '../models/board.model'
import ApiError from '../utils/api-error'

class BoardValidation {
  createNew: RequestHandler = (req, _res, next) => {
    try {
      CreateBoardSchema.parse(req.body)
      next()
    } catch (error) {
      next(
        new ApiError(
          StatusCodes.UNPROCESSABLE_ENTITY,
          fromError(error).toString(),
        ),
      )
    }
  }

  update: RequestHandler = (req, _res, next) => {
    try {
      UpdateBoardSchema.parse(req.body)
      next()
    } catch (error) {
      next(
        new ApiError(
          StatusCodes.UNPROCESSABLE_ENTITY,
          fromError(error).toString(),
        ),
      )
    }
  }

  moveCardToDifferentColumn: RequestHandler = (req, _res, next) => {
    try {
      MoveCardToDifferentColumnSchema.parse(req.body)
      next()
    } catch (error) {
      next(
        new ApiError(
          StatusCodes.UNPROCESSABLE_ENTITY,
          fromError(error).toString(),
        ),
      )
    }
  }
}

export const boardValidation = new BoardValidation()
