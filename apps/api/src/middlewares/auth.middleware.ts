import type { RequestHandler } from 'express'
import { StatusCodes } from 'http-status-codes'
import { TokenExpiredError, verify } from 'jsonwebtoken'
import { env } from '../config/environment'
import ApiError from '../utils/api-error'

export const authMiddleware: RequestHandler = (req, _res, next) => {
  // eslint-disable-next-line @typescript-eslint/no-unsafe-member-access
  const accessToken = req.cookies?.accessToken as string | undefined

  if (!accessToken) {
    next(new ApiError(StatusCodes.UNAUTHORIZED, 'Unauthorized'))

    return
  }

  try {
    req.jwtDecoded = verify(accessToken, env.ACCESS_JWT_SECRET)
    next()
  } catch (error) {
    if (error instanceof TokenExpiredError) {
      next(new ApiError(StatusCodes.GONE, 'Token expired'))
    } else {
      next(new ApiError(StatusCodes.UNAUTHORIZED, 'Unauthorized'))
    }
  }
}
