import { pick } from 'lodash'
import type { WithId } from 'mongodb'
import type { UserSchema } from '../models/user.model'

export const pickUser = (user: WithId<UserSchema> | null) => {
  if (!user) {
    return {}
  }

  return pick(user, [
    '_id',
    'email',
    'username',
    'displayName',
    'avatar',
    'role',
    'isActive',
    'createdAt',
    'updatedAt',
  ])
}
