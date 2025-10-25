import express, { type Router } from 'express'
import { StatusCodes } from 'http-status-codes'
import { boardRouter } from './board.route'
import { cardRouter } from './card.route'
import { columnRouter } from './column.route'
import { invitationRoute } from './invitation.route'
import { userRoute } from './user.route'

const router = express.Router()

router.get('/status', (req, res) => {
  res.status(StatusCodes.OK).json({ message: 'APIsV1 are ready to use.' })
})

router.use('/boards', boardRouter)
router.use('/columns', columnRouter)
router.use('/cards', cardRouter)
router.use('/users', userRoute)
router.use('/invitations', invitationRoute)

export const APIs_V1: Router = router
