import { omit } from 'lodash'
import { ObjectId } from 'mongodb'
import { getDb } from '../config/mongodb'
import {
  type CreateUser,
  USER_COLLECTION_NAME,
  USER_COLLECTION_SCHEMA,
  type UserSchema,
} from '../models/user.model'

const INVALID_UPDATE_FIELDS = ['_id', 'email', 'username', 'createdAt']

class UserRepository {
  createNew = async (data: CreateUser) => {
    const validData = this.validateBeforeCreate(data)

    return await this.getCollection().insertOne(validData)
  }

  findOneById = async (userId: string | ObjectId) => {
    return await this.getCollection().findOne({ _id: new ObjectId(userId) })
  }

  findOneByEmail = async (email: string) =>
    await this.getCollection().findOne({ email })

  update = async (userId: string | ObjectId, data: Partial<UserSchema>) => {
    const updateData = {
      ...omit(data, INVALID_UPDATE_FIELDS),
      updatedAt: new Date(),
    }

    return await this.getCollection().findOneAndUpdate(
      { _id: new ObjectId(userId), _destroy: false },
      { $set: updateData },
      { returnDocument: 'after' },
    )
  }

  private getCollection = () =>
    getDb().collection<UserSchema>(USER_COLLECTION_NAME)

  private validateBeforeCreate = (data: CreateUser) => {
    return USER_COLLECTION_SCHEMA.parse(data)
  }
}

export const userRepository = new UserRepository()
