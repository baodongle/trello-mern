import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { fromError } from 'zod-validation-error'
import { CreateNewBoardInvitationSchema } from '../models/invitation.model'
import ApiError from '../utils/api-error'

class InvitationValidation {
  createNewBoardInvitation: RequestHandler = (req, res, next) => {
    try {
      CreateNewBoardInvitationSchema.parse(req.body)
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

export const invitationValidation = new InvitationValidation()
