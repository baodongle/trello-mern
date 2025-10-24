import { Router } from 'express'
import { columnController } from '../../controllers/column.controller'
import { authMiddleware } from '../../middlewares/auth.middleware'
import { columnValidation } from '../../validations/column.validation'

const router = Router()

router
  .route('/')
  .post(authMiddleware, columnValidation.createNew, columnController.createNew)
router
  .route('/:id')
  .patch(authMiddleware, columnValidation.update, columnController.update)
  .delete(
    authMiddleware,
    columnValidation.deleteItem,
    columnController.deleteItem,
  )

export const columnRouter: Router = router
