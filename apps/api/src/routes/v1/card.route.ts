import { Router } from 'express'
import { cardController } from '../../controllers/card.controller'
import { cardValidation } from '../../validations/card.validation'

const router = Router()

router.route('/').post(cardValidation.createNew, cardController.createNew)
router.route('/:id').put(cardValidation.update, cardController.update)

export const cardRouter: Router = router
