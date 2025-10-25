import { Router } from 'express'
import { boardController } from '../../controllers/board.controller'
import { authMiddleware } from '../../middlewares/auth.middleware'
import { boardValidation } from '../../validations/board.validation'

const router = Router()

router
  .route('/')
  .get(authMiddleware, boardController.getBoards)
  .post(authMiddleware, boardValidation.createNew, boardController.createNew)
router
  .route('/:id')
  .get(authMiddleware, boardController.getDetails)
  .patch(authMiddleware, boardValidation.update, boardController.update)
router
  .route('/actions/move-card')
  .post(
    authMiddleware,
    boardValidation.moveCardToDifferentColumn,
    boardController.moveCardToDifferentColumn,
  )

export const boardRouter: Router = router
