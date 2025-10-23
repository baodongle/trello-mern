import bcrypt from 'bcryptjs'
import { StatusCodes } from 'http-status-codes'
import { v4 as uuidv4 } from 'uuid'
import { env } from '../config/environment'
import type { CreateUser } from '../models/user.model'
import { brevoProvider } from '../providers/brevo.provider'
import { userRepository } from '../repositories/user.repository'
import ApiError from '../utils/api-error'

class UserService {
  createNew = async (body: CreateUser) => {
    const existedUser = await userRepository.findOneByEmail(body.email)

    if (existedUser) {
      throw new ApiError(StatusCodes.CONFLICT, 'User already exists!')
    }

    const nameFromEmail = body.email.split('@')[0]
    const verifyToken = uuidv4()
    const newUser = {
      email: body.email,
      password: bcrypt.hashSync(body.password, 8),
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
}

export const userService = new UserService()
