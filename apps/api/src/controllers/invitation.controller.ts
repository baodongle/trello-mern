import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { invitationService } from '../services/invitation.service'

class InvitationController {
  createNewBoardInvitation: RequestHandler = async (req, res, next) => {
    try {
      const { _id: inviterId } = req.jwtDecoded
      const invitation = await invitationService.createNewBoardInvitation(
        req.body,
        inviterId,
      )

      res.status(StatusCodes.CREATED).json(invitation)
    } catch (error) {
      next(error)
    }
  }

  getInvitations: RequestHandler = async (req, res, next) => {
    try {
      const { _id: userId } = req.jwtDecoded
      const invitations = await invitationService.getInvitations(userId)

      res.status(StatusCodes.OK).json(invitations)
    } catch (error) {
      next(error)
    }
  }

  updateBoardInvitation: RequestHandler = async (req, res, next) => {
    try {
      const { _id: userId } = req.jwtDecoded
      const { invitationId } = req.params
      const { status } = req.body
      const updatedInvitation = await invitationService.updateBoardInvitation(
        userId,
        invitationId,
        status,
      )

      res.status(StatusCodes.OK).json(updatedInvitation)
    } catch (error) {
      next(error)
    }
  }
}

export const invitationController = new InvitationController()
