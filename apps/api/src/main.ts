import exitHook from 'exit-hook'
import express from 'express'
import { env } from './config/environment'
import { closeDb, connectDb } from './config/mongodb'

const startServer = () => {
  const host = env.HOST
  const port = env.PORT

  const app = express()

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
