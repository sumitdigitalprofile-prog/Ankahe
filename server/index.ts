import mongoose from 'mongoose'
import web from './app.js'
import { connectDatabase } from './database.js'

await connectDatabase()
const port = Number(process.env.PORT ?? 3001)
const listener = web.listen(port, process.env.HOST ?? '127.0.0.1', () => console.log('Ankahe API listening on port ' + port))
async function stop() {
  listener.close()
  await mongoose.disconnect()
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
