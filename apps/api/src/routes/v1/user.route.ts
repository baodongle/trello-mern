import { Router } from 'express'
import { userController } from '../../controllers/user.controller'
import { userValidation } from '../../validations/user.validation'

const router = Router()

router.route('/').post(userValidation.createNew, userController.createNew)

router
  .route('/verify')
  .put(userValidation.verifyAccount, userController.verifyAccount)

router.route('/login').post(userValidation.login, userController.login)

router.route('/logout').delete(userController.logout)

router.route('/refresh-token').post(userController.refreshToken)

export const userRoute: Router = router
