import type { Handler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { fromError } from 'zod-validation-error'
import { CreateColumnSchema } from '../models/column.model'
import ApiError from '../utils/api-error'

class ColumnValidation {
  createNew: Handler = (req, _res, next) => {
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
}

export const columnValidation = new ColumnValidation()
