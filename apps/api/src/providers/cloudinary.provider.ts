import { type UploadApiResponse, v2 as cloudinary } from 'cloudinary'
import { createReadStream } from 'streamifier'
import { env } from '../config/environment'

cloudinary.config({
  cloud_name: env.CLOUDINARY_CLOUD_NAME,
  api_key: env.CLOUDINARY_API_KEY,
  api_secret: env.CLOUDINARY_API_SECRET,
})

class CloudinaryProvider {
  streamUpload = (fileBuffer: Buffer, folderName: string) => {
    return new Promise<UploadApiResponse>((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: folderName },
        (error, result) => {
          if (error || !result) {
            reject(error) // eslint-disable-line @typescript-eslint/prefer-promise-reject-errors
          } else {
            resolve(result)
          }
        },
      )

      createReadStream(fileBuffer).pipe(stream)
    })
  }
}

export const cloudinaryProvider = new CloudinaryProvider()
