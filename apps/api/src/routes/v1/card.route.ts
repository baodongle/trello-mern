import { Router } from 'express'
import { cardController } from '../../controllers/card.controller'
import { authMiddleware } from '../../middlewares/auth.middleware'
import { cardValidation } from '../../validations/card.validation'

const router = Router()

router
  .route('/')
  .post(authMiddleware, cardValidation.createNew, cardController.createNew)
router
  .route('/:id')
  .patch(authMiddleware, cardValidation.update, cardController.update)

export const cardRouter: Router = router
