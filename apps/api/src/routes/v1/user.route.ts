import { Router } from 'express'
import { userController } from '../../controllers/user.controller'
import { authMiddleware } from '../../middlewares/auth.middleware'
import { uploadMiddleware } from '../../middlewares/upload.middleware'
import { userValidation } from '../../validations/user.validation'

const router = Router()

router.route('/').post(userValidation.createNew, userController.createNew)

router
  .route('/verify')
  .put(userValidation.verifyAccount, userController.verifyAccount)

router.route('/login').post(userValidation.login, userController.login)

router.route('/logout').delete(userController.logout)

router.route('/refresh-token').post(userController.refreshToken)

router
  .route('/update')
  .patch(
    authMiddleware,
    uploadMiddleware.single('avatar'),
    userValidation.update,
    userController.update,
  )

export const userRoute: Router = router
