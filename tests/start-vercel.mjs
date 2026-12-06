import { createServer } from 'node:http'
import mongoose from 'mongoose'
import handler from '../api/index.ts'

const listener = createServer(handler).listen(Number(process.env.PORT), '127.0.0.1')
async function stop() {
  listener.close()
  await mongoose.disconnect()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
