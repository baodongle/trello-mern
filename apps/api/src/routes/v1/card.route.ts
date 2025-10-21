import express, { type Router } from 'express'
import { cardController } from '../../controllers/card.controller'
import { cardValidation } from '../../validations/card.validation'

const router = express.Router()

router.route('/').post(cardValidation.createNew, cardController.createNew)

export const cardRouter: Router = router
