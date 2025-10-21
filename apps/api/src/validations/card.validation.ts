import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { fromError } from 'zod-validation-error'
import { CreateCardSchema, UpdateCardSchema } from '../models/card.model'
import ApiError from '../utils/api-error'

class CardValidation {
  createNew: RequestHandler = (req, _res, next) => {
    try {
      CreateCardSchema.parse(req.body)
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
      UpdateCardSchema.parse(req.body)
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

export const cardValidation = new CardValidation()
