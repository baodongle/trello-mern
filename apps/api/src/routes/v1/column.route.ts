import express, { type Router } from 'express'
import { columnController } from '../../controllers/column.controller'
import { columnValidation } from '../../validations/column.validation'

const router = express.Router()

router.route('/').post(columnValidation.createNew, columnController.createNew)

export const columnRouter: Router = router
