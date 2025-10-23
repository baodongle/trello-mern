import { Router } from 'express'
import { userController } from '../../controllers/user.controller'
import { userValidation } from '../../validations/user.validation'

const router = Router()

router.route('/').post(userValidation.createNew, userController.createNew)

export const userRoute: Router = router
