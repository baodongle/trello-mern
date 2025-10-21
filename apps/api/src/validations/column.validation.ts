import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { fromError } from 'zod-validation-error'
import {
  CreateColumnSchema,
  DeleteColumnSchema,
  UpdateColumnSchema,
} from '../models/column.model'
import ApiError from '../utils/api-error'

class ColumnValidation {
  createNew: RequestHandler = (req, _res, next) => {
    try {
      CreateColumnSchema.parse(req.body)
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
      UpdateColumnSchema.parse(req.body)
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

  deleteItem: RequestHandler = (req, _res, next) => {
    try {
      DeleteColumnSchema.parse(req.params)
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

export const columnValidation = new ColumnValidation()
