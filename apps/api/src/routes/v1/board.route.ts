import express, { type Router } from 'express'
import { boardController } from '../../controllers/board.controller'
import { boardValidation } from '../../validations/board.validation'

const router = express.Router()

router.route('/').post(boardValidation.createNew, boardController.createNew)
router
  .route('/:id')
  .get(boardController.getDetails)
  .put(boardValidation.update, boardController.update)
router
  .route('/supports/moving_card')
  .put(
    boardValidation.moveCardToDifferentColumn,
    boardController.moveCardToDifferentColumn,
  )

export const boardRouter: Router = router
