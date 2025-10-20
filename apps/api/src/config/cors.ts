import type { CorsOptions } from 'cors'
import { StatusCodes } from 'http-status-codes'
import ApiError from '../utils/api-error'
import { WHITELIST_DOMAINS } from '../utils/constants'
import { env } from './environment'

export const corsOptions: CorsOptions = {
  origin: (requestOrigin, callback) => {
    const origin = requestOrigin ?? ''

    if (env.NODE_ENV === 'development') {
      callback(null, true)

      return
    }
    if (WHITELIST_DOMAINS.includes(origin)) {
      callback(null, true)

      return
    }

    callback(
      new ApiError(
        StatusCodes.FORBIDDEN,
        `${origin} not allowed by our CORS Policy.`,
      ),
    )
  },
  optionsSuccessStatus: StatusCodes.OK,
  credentials: true,
}
