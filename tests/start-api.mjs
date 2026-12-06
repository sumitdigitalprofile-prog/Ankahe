import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp, writeFile } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { MongoMemoryServer } from 'mongodb-memory-server'
import { SMTPServer } from 'smtp-server'
import bcrypt from 'bcrypt'
import mongoose from 'mongoose'

const testRoot = resolve('.mongo-test')
await mkdir(testRoot, { recursive: true })
const dbPath = await mkdtemp(join(testRoot, 'run-'))
const installed = join(process.env.ProgramFiles || '/', 'MongoDB', 'Server', '8.0', 'bin', 'mongod.exe')
const systemBinary = process.env.MONGOMS_SYSTEM_BINARY || (existsSync(installed) ? installed : undefined)
const mongo = await MongoMemoryServer.create({ instance: { dbPath }, binary: { systemBinary, downloadDir: testRoot, ...(systemBinary ? { version: '8.0.13' } : {}) } })
const port = process.env.ANKAHE_TEST_PORT
const mailbox = process.env.ANKAHE_TEST_MAILBOX
let smtp
let mailEnv = {}

if (mailbox) {
  await mkdir(mailbox, { recursive: true })
  await writeFile(join(mailbox, 'database-uri.txt'), mongo.getUri())
  smtp = new SMTPServer({
    disabledCommands: ['AUTH', 'STARTTLS'],
    onData(stream, session, done) {
      const chunks = []
      stream.on('data', (chunk) => chunks.push(chunk))
      stream.once('error', done)
      stream.once('end', () => {
        const address = session.envelope.rcptTo[0]?.address ?? ''
        if (!/^[a-z0-9_]+@example\.test$/.test(address)) return done(new Error('Expected a test recipient'))
        writeFile(join(mailbox, address + '.eml'), Buffer.concat(chunks)).then(() => done(), done)
      })
    },
  })
  await new Promise((ready) => smtp.listen(0, '127.0.0.1', ready))
  mailEnv = { SMTP_URL: 'smtp://127.0.0.1:' + smtp.server.address().port, MAIL_FROM: 'recovery@example.test' }

  await mongoose.connect(mongo.getUri())
  await mongoose.connection.collection('users').insertOne({
    displayName: 'Test Moderator', username: 'test_moderator', email: 'moderator@example.test',
    passwordHash: await bcrypt.hash('moderator-test-only', 12), role: 'moderator', status: 'active',
  })
  await mongoose.disconnect()
}

const serverless = process.env.ANKAHE_TEST_SERVERLESS === '1'
const server = spawn(process.execPath, serverless ? ['--import', 'tsx', 'tests/start-vercel.mjs'] : ['dist-server/index.js'], {
  stdio: 'inherit',
  env: { ...process.env, ...mailEnv, ...(serverless ? { VERCEL: '1' } : {}), HOST: '127.0.0.1', PORT: port, NODE_ENV: 'test', SERVE_STATIC: '1', MONGODB_URI: mongo.getUri(), JWT_SECRET: randomBytes(32).toString('hex'), APP_ORIGIN: 'http://127.0.0.1:' + port },
})
async function stop() {
  if (server.exitCode === null) server.kill()
  await mongo.stop({ doCleanup: true, force: true })
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
server.once('exit', (code) => {
  process.exitCode = code ?? 0
  smtp?.close()
  void mongo.stop({ doCleanup: true, force: true })
})
