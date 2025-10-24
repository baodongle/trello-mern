import cookieParser from 'cookie-parser'
import cors from 'cors'
import exitHook from 'exit-hook'
import express from 'express'
import nocache from 'nocache'
import { corsOptions } from './config/cors'
import { env } from './config/environment'
import { closeDb, connectDb } from './config/mongodb'
import { errorHandlingMiddleware } from './middlewares/error-handling.middleware'
import { APIs_V1 } from './routes/v1'

const startServer = () => {
  const host = env.HOST
  const port = env.PORT

  const app = express()

  app.use(nocache())

  app.use(cookieParser())

  app.use(cors(corsOptions))

  app.use(express.json())

  app.use('/v1', APIs_V1)

  app.use(errorHandlingMiddleware)

  app.listen(port, host, () => {
    console.log(`3. [ ready ] http://${host}:${port}`)
  })

  exitHook(() => {
    console.log('4. Server is shutting down...')
    void closeDb()
    console.log('5. Disconnected from MongoDB Cloud Atlas')
  })
}

void (async () => {
  try {
    console.log('1. Connecting to MongoDB Cloud Atlas...')
    await connectDb()
    console.log('2. Connected to MongoDB Cloud Atlas!')
    startServer()
  } catch (error) {
    console.error(error)
    process.exit(0)
  }
})()
