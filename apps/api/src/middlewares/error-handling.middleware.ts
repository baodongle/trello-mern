import type { ErrorRequestHandler } from 'express'
import { getReasonPhrase, StatusCodes } from 'http-status-codes'
import { env } from '../config/environment'

export const errorHandlingMiddleware: ErrorRequestHandler = (
  err: Error & { statusCode?: StatusCodes },
  _req,
  res,
  _next,
) => {
  if (!err.statusCode) {
    err.statusCode = StatusCodes.INTERNAL_SERVER_ERROR
  }

  const responseError = {
    statusCode: err.statusCode,
    message: err.message || getReasonPhrase(err.statusCode),
    stack: err.stack,
  }

  if (env.NODE_ENV !== 'development') {
    // eslint-disable-next-line no-restricted-syntax/noDeleteOperator
    delete responseError.stack
  }

  res.status(responseError.statusCode).json(responseError)
}
