import express, { type Router } from 'express'
import { StatusCodes } from 'http-status-codes'
import { boardRouter } from './board.route'

const router = express.Router()

router.get('/status', (req, res) => {
  res.status(StatusCodes.OK).json({ message: 'APIsV1 are ready to use.' })
})

router.use('/boards', boardRouter)

export const APIs_V1: Router = router
