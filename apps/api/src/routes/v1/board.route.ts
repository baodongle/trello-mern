import express, { type Router } from 'express'
import { boardController } from '../../controllers/board.controller'
import { boardValidation } from '../../validations/board.validation'

const router = express.Router()

router.route('/').post(boardValidation.createNew, boardController.createNew)

export const boardRouter: Router = router
