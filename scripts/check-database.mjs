import mongoose from 'mongoose'

if (!process.env.MONGODB_URI) {
  console.error('Set MONGODB_URI in your environment or local .env file.')
  process.exitCode = 1
} else {
  try {
    await mongoose.connect(process.env.MONGODB_URI, {
      serverSelectionTimeoutMS: 10_000,
      connectTimeoutMS: 10_000,
      autoIndex: false,
      autoCreate: false,
    })
    await mongoose.connection.db.admin().ping()
    console.log('MongoDB connection verified. Selected database: ' + mongoose.connection.name)
  } catch (error) {
    console.error('MongoDB connection failed (' + error.name + '). Check the connection string, database user, network access and cluster availability.')
    process.exitCode = 1
  } finally {
    await mongoose.disconnect()
  }
}
