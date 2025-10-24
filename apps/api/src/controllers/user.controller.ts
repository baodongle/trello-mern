import type { CookieOptions, RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import ms from 'ms'
import { userService } from '../services/user.service'
import ApiError from '../utils/api-error'

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: 'none',
  maxAge: ms('14d'),
}

class UserController {
  createNew: RequestHandler = async (req, res, next) => {
    try {
      const createdUser = await userService.createNew(req.body)

      res.status(StatusCodes.CREATED).json(createdUser)
    } catch (error) {
      next(error)
    }
  }

  verifyAccount: RequestHandler = async (req, res, next) => {
    try {
      const result = await userService.verifyAccount(req.body)

      res.status(StatusCodes.OK).json(result)
    } catch (error) {
      next(error)
    }
  }

  login: RequestHandler = async (req, res, next) => {
    try {
      const result = await userService.login(req.body)

      res.cookie('accessToken', result.accessToken, cookieOptions)
      res.cookie('refreshToken', result.refreshToken, cookieOptions)
      res.status(StatusCodes.OK).json(result)
    } catch (error) {
      next(error)
    }
  }

  logout: RequestHandler = (_req, res, next) => {
    try {
      res.clearCookie('accessToken')
      res.clearCookie('refreshToken')
      res.status(StatusCodes.OK).json()
    } catch (error) {
      next(error)
    }
  }

  refreshToken: RequestHandler = (req, res, next) => {
    try {
      // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
      const token = req.cookies?.refreshToken as string | undefined

      if (!token) {
        next(new ApiError(StatusCodes.BAD_REQUEST, 'Refresh token not found!'))

        return
      }

      const result = userService.refreshToken(token)

      res.cookie('accessToken', result.accessToken, cookieOptions)
      res.status(StatusCodes.OK).json(result)
      // eslint-disable-next-line @typescript-eslint/no-unused-vars
    } catch (error) {
      next(new ApiError(StatusCodes.FORBIDDEN, 'Invalid refresh token!'))
    }
  }

  update: RequestHandler = async (req, res, next) => {
    try {
      const { _id: userId } = req.jwtDecoded
      const userAvatarFile = req.file
      const updatedUser = await userService.update(
        userId,
        req.body,
        userAvatarFile,
      )

      res.status(StatusCodes.OK).json(updatedUser)
    } catch (error) {
      next(error)
    }
  }
}

export const userController = new UserController()
