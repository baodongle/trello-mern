import type { Handler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { fromError } from 'zod-validation-error'
import { CreateBoardSchema } from '../models/board.model'
import ApiError from '../utils/api-error'

class BoardValidation {
  createNew: Handler = (req, _res, next) => {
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
}

export const boardValidation = new BoardValidation()
