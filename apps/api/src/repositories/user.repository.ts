import { omit } from 'lodash'
import { ObjectId } from 'mongodb'
import { getDb } from '../config/mongodb'
import {
  type CreateUser,
  type UpdateUser,
  USER_COLLECTION_NAME,
  USER_COLLECTION_SCHEMA,
  type UserSchema,
} from '../models/user.model'

const INVALID_UPDATE_FIELDS = ['_id', 'email', 'username', 'createdAt']

class UserRepository {
  createNew = async (data: CreateUser) => {
    const validData = this.validateBeforeCreate(data)

    return await getDb()
      .collection<UserSchema>(USER_COLLECTION_NAME)
      .insertOne(validData)
  }

  findOneById = async (userId: string | ObjectId) => {
    return await getDb()
      .collection<UserSchema>(USER_COLLECTION_NAME)
      .findOne({ _id: new ObjectId(userId) })
  }

  findOneByEmail = async (email: string) => {
    return await getDb()
      .collection<UserSchema>(USER_COLLECTION_NAME)
      .findOne({ email })
  }

  update = async (userId: string | ObjectId, data: UpdateUser) => {
    const updateData = {
      ...omit(data, INVALID_UPDATE_FIELDS),
      updatedAt: new Date(),
    }

    return await getDb()
      .collection<UserSchema>(USER_COLLECTION_NAME)
      .findOneAndUpdate(
        { _id: new ObjectId(userId), _destroy: false },
        { $set: updateData },
        { returnDocument: 'after' },
      )
  }

  private validateBeforeCreate = (data: CreateUser) => {
    return USER_COLLECTION_SCHEMA.parse(data)
  }
}

export const userRepository = new UserRepository()
