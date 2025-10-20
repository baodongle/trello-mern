import type { StatusCodes } from 'http-status-codes'

class ApiError extends Error {
  constructor(
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore
    private statusCode: StatusCodes,
    message: string,
  ) {
    super(message)
    this.name = 'ApiError'
    Error.captureStackTrace(this, this.constructor)
  }
}

export default ApiError
