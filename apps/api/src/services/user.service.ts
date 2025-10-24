import * as argon2 from 'argon2'
import { StatusCodes } from 'http-status-codes'
import { sign, verify } from 'jsonwebtoken'
import { pick } from 'lodash'
import type { WithId } from 'mongodb'
import { v4 as uuidv4 } from 'uuid'
import { env } from '../config/environment'
import type {
  CreateUser,
  Login,
  UpdateUser,
  UserSchema,
  VerifyAccount,
} from '../models/user.model'
import { brevoProvider } from '../providers/brevo.provider'
import { cloudinaryProvider } from '../providers/cloudinary.provider'
import { userRepository } from '../repositories/user.repository'
import ApiError from '../utils/api-error'
import { pickUser } from '../utils/formatter'

class UserService {
  createNew = async (body: CreateUser) => {
    const existedUser = await userRepository.findOneByEmail(body.email)

    if (existedUser) {
      throw new ApiError(StatusCodes.CONFLICT, 'User already exists!')
    }

    const nameFromEmail = body.email.split('@')[0]
    const verifyToken = uuidv4()
    const hashPassword = await argon2.hash(body.password)
    const newUser = {
      email: body.email,
      password: hashPassword,
      displayName: nameFromEmail,
      verifyToken,
    }
    const createdUser = await userRepository.createNew(newUser)

    const verificationLink = `http://${env.HOST}:${env.PORT}/account/verification?email=${body.email}&token=${verifyToken}`
    const customSubject =
      'Trello: Please verify your email before using our services!'
    const htmlContent = `
      <h3>Here is your verification link:</h3>
      <h3>${verificationLink}</h3>
      <h3>Sincerely</h3>
    `

    await brevoProvider.sendEmail(body.email, customSubject, htmlContent)

    return createdUser
  }

  verifyAccount = async (body: VerifyAccount) => {
    const existUser = await userRepository.findOneByEmail(body.email)

    if (!existUser) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'User not found!')
    }
    if (existUser.isActive) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'User already verified!')
    }
    if (existUser.verifyToken !== body.token) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Invalid token!')
    }

    const data = {
      isActive: true,
      verifyToken: null,
    }
    const updatedUser = await userRepository.update(existUser._id, data)

    return pickUser(updatedUser)
  }

  login = async (body: Login) => {
    const existUser = await userRepository.findOneByEmail(body.email)

    if (!existUser) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'User not found!')
    }
    if (!existUser.isActive) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'User not verified!')
    }

    const match = await argon2.verify(existUser.password, body.password)

    if (!match) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'Invalid password!')
    }

    const userInfo = pick(existUser, ['_id', 'email'])
    const accessToken = sign(userInfo, env.ACCESS_JWT_SECRET, {
      expiresIn: '1h',
    })
    const refreshToken = sign(userInfo, env.REFRESH_JWT_SECRET, {
      expiresIn: '14d',
    })

    return { ...pickUser(existUser), accessToken, refreshToken }
  }

  refreshToken = (refreshToken: string) => {
    const refreshTokenDecoded = verify(refreshToken, env.REFRESH_JWT_SECRET)
    const userInfo = pick(refreshTokenDecoded, ['_id', 'email'])
    const accessToken = sign(userInfo, env.ACCESS_JWT_SECRET, {
      expiresIn: '1h',
    })

    return { accessToken }
  }

  update = async (
    userId: string,
    data: UpdateUser,
    userAvatarFile?: Express.Multer.File,
  ) => {
    const existUser = await userRepository.findOneById(userId)

    if (!existUser) {
      throw new ApiError(StatusCodes.NOT_FOUND, 'User not found!')
    }
    if (!existUser.isActive) {
      throw new ApiError(StatusCodes.BAD_REQUEST, 'User not verified!')
    }

    let updatedUser: WithId<UserSchema> | null

    if (data.currentPassword && data.newPassword) {
      const match = await argon2.verify(
        existUser.password,
        data.currentPassword,
      )

      if (!match) {
        throw new ApiError(StatusCodes.BAD_REQUEST, 'Invalid password!')
      }

      const hashPassword = await argon2.hash(data.newPassword)

      updatedUser = await userRepository.update(userId, {
        password: hashPassword,
      })
    } else if (userAvatarFile) {
      const uploadResult = await cloudinaryProvider.streamUpload(
        userAvatarFile.buffer,
        'users',
      )

      updatedUser = await userRepository.update(userId, {
        avatar: uploadResult.secure_url,
      })
    } else {
      updatedUser = await userRepository.update(userId, data)
    }

    return pickUser(updatedUser)
  }
}

export const userService = new UserService()
