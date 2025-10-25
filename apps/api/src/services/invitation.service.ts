import { StatusCodes } from 'http-status-codes'
import type {
  CreateInvitation,
  CreateNewBoardInvitation,
  UpdateInvitation,
} from '../models/invitation.model'
import { boardRepository } from '../repositories/board.repository'
import { invitationRepository } from '../repositories/invitation.repository'
import { userRepository } from '../repositories/user.repository'
import ApiError from '../utils/api-error'
import type { BOARD_INVITATION_STATUS } from '../utils/constants'
import { pickUser } from '../utils/formatter'

class InvitationService {
  createNewBoardInvitation = async (
    body: CreateNewBoardInvitation,
    inviterId: string,
  ) => {
    const [inviter, invitee, board] = await Promise.all([
      userRepository.findOneById(inviterId),
      userRepository.findOneByEmail(body.inviteeEmail),
      boardRepository.findOneById(body.boardId),
    ])

    if (!inviter || !invitee || !board) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Invalid invitation')
    }
    // Check if inviter is a board owner or member
    if (
      ![...board.ownerIds, ...board.memberIds].some((id) =>
        id.equals(inviterId),
      )
    ) {
      throw new ApiError(
        StatusCodes.FORBIDDEN,
        'Only board owners and members can send invitations',
      )
    }
    // Check if invitee is already a board member
    if (
      ![...board.ownerIds, ...board.memberIds].some((id) =>
        id.equals(invitee._id),
      )
    ) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        'User is already a member of this board',
      )
    }
    // Check if invitee is already a board member
    const existingInvitation = await invitationRepository.findByUser(
      invitee._id,
    )
    const hasPendingInvitation = existingInvitation.some((invitation) => {
      return (
        invitation.boardInvitation.boardId.equals(board._id) &&
        invitation.boardInvitation.status === 'pending'
      )
    })

    if (hasPendingInvitation) {
      throw new ApiError(
        StatusCodes.BAD_REQUEST,
        'User already has a pending invitation to this board',
      )
    }

    const newInvitationData = {
      inviterId,
      inviteeId: invitee._id.toString(),
      boardInvitation: {
        boardId: board._id.toString(),
        status: 'pending',
      },
    } satisfies CreateInvitation
    const createdInvitation =
      await invitationRepository.createNewBoardInvitation(newInvitationData)
    const getInvitation = await invitationRepository.findOneById(
      createdInvitation.insertedId,
    )

    return {
      ...getInvitation,
      board,
      inviter: pickUser(inviter),
      invitee: pickUser(invitee),
    }
  }

  getInvitations = async (userId: string) => {
    const invitations = await invitationRepository.findByUser(userId)

    return invitations.map((invitation) => {
      return {
        ...invitation,
        inviter: invitation.inviter[0] || {},
        invitee: invitation.invitee[0] || {},
        board: invitation.board[0] || {},
      }
    })
  }

  updateBoardInvitation = async (
    userId: string,
    invitationId: string,
    status: (typeof BOARD_INVITATION_STATUS)[number],
  ) => {
    const invitation = await invitationRepository.findOneById(invitationId)

    if (!invitation) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Invitation not found!')
    }

    const board = await boardRepository.findOneById(
      invitation.boardInvitation.boardId,
    )

    if (!board) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'Board not found!')
    }
    if (status === 'accepted' && !invitation.inviteeId.equals(userId)) {
      throw new ApiError(
        StatusCodes.FORBIDDEN,
        'Only the invitee can accept this invitation!',
      )
    }

    const updateData = {
      boardInvitation: {
        boardId: board._id.toString(),
        status,
      },
    } satisfies UpdateInvitation

    const updatedInvitation = await invitationRepository.update(
      invitationId,
      updateData,
    )

    if (updatedInvitation?.boardInvitation.status === 'accepted') {
      await boardRepository.pushMemberIds(board._id, userId)
    }

    return updatedInvitation
  }
}

export const invitationService = new InvitationService()
