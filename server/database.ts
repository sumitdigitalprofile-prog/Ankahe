import mongoose from 'mongoose'
import * as models from './models.js'

let initialization: Promise<void> | undefined

async function initialize() {
  const uri = process.env.MONGODB_URI
  if (!uri) throw new Error('Set MONGODB_URI before starting the API.')
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000, maxPoolSize: 10 })
  await Promise.all([
    models.User, models.Post, models.Comment, models.Like, models.Bookmark,
    models.Follow, models.Session, models.Recovery, models.Report,
  ].map((model) => model.init()))
  const moderator = process.env.MODERATOR_USERNAME
  if (moderator) await models.User.updateOne({ username: moderator, status: 'active' }, { role: 'moderator' })
}

// Share connection and index initialization between concurrent requests in one worker.
export function connectDatabase() {
  initialization ??= initialize().catch((error) => {
    initialization = undefined
    throw error
  })
  return initialization
}
