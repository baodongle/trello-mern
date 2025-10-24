import { StatusCodes } from 'http-status-codes'
import multer from 'multer'
import ApiError from '../utils/api-error'

const LIMIT_COMMON_FILE_SIZE = 10 * 1024 * 1024
const ALLOW_COMMON_FILE_TYPES = ['image/jpg', 'image/jpeg', 'image/png']

export const uploadMiddleware = multer({
  limits: { fileSize: LIMIT_COMMON_FILE_SIZE },
  fileFilter: (_req, file, callback) => {
    if (ALLOW_COMMON_FILE_TYPES.includes(file.mimetype)) {
      callback(null, true)
    } else {
      callback(
        new ApiError(
          StatusCodes.UNPROCESSABLE_ENTITY,
          'Only image files are allowed!',
        ),
      )
    }
  },
})
