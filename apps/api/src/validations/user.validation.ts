import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { fromError } from 'zod-validation-error'
import { CreateUserSchema } from '../models/user.model'
import ApiError from '../utils/api-error'

class UserValidation {
  createNew: RequestHandler = (req, res, next) => {
    try {
      CreateUserSchema.parse(req.body)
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

export const userValidation = new UserValidation()
