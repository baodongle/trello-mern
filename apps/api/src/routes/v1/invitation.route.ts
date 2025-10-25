import { Router } from 'express'
import { invitationController } from '../../controllers/invitation.controller'
import { authMiddleware } from '../../middlewares/auth.middleware'
import { invitationValidation } from '../../validations/invitation.validation'

const router = Router()

router
  .route('/')
  .get(authMiddleware, invitationController.getInvitations)
  .post(
    authMiddleware,
    invitationValidation.createNewBoardInvitation,
    invitationController.createNewBoardInvitation,
  )
router
  .route('/:invitationId')
  .patch(authMiddleware, invitationController.updateBoardInvitation)

export const invitationRoute: Router = router
