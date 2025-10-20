import { type Db, MongoClient, ServerApiVersion } from 'mongodb'
import { env } from './environment'

let trelloDatabaseInstance: Db | null = null

const mongoClientInstance = new MongoClient(env.MONGODB_URI, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
})

export const connectDb = async () => {
  await mongoClientInstance.connect()

  trelloDatabaseInstance = mongoClientInstance.db(env.DATABASE_NAME)
}

export const closeDb = async () => {
  await mongoClientInstance.close()
}

export const getDb = () => {
  if (!trelloDatabaseInstance) {
    throw new Error('Database instance is not initialized')
  }

  return trelloDatabaseInstance
}
