import { randomBytes } from 'node:crypto'
import { spawn } from 'node:child_process'
import { existsSync } from 'node:fs'
import { mkdir, mkdtemp } from 'node:fs/promises'
import { resolve, join } from 'node:path'
import { MongoMemoryServer } from 'mongodb-memory-server'

const testRoot = resolve('.mongo-test')
await mkdir(testRoot, { recursive: true })
const dbPath = await mkdtemp(join(testRoot, 'run-'))
const installed = join(process.env.ProgramFiles || '/', 'MongoDB', 'Server', '8.0', 'bin', 'mongod.exe')
const systemBinary = process.env.MONGOMS_SYSTEM_BINARY || (existsSync(installed) ? installed : undefined)
const mongo = await MongoMemoryServer.create({ instance: { dbPath }, binary: { systemBinary, downloadDir: testRoot, ...(systemBinary ? { version: '8.0.13' } : {}) } })
const port = process.env.ANKAHE_TEST_PORT
const server = spawn(process.execPath, ['dist-server/index.js'], {
  stdio: 'inherit',
  env: { ...process.env, HOST: '127.0.0.1', PORT: port, NODE_ENV: 'test', SERVE_STATIC: '1', MONGODB_URI: mongo.getUri(), JWT_SECRET: randomBytes(32).toString('hex'), APP_ORIGIN: 'http://127.0.0.1:' + port },
})
async function stop() {
  if (server.exitCode === null) server.kill()
  await mongo.stop({ doCleanup: true, force: true })
}
process.once('SIGINT', stop)
process.once('SIGTERM', stop)
server.once('exit', (code) => { process.exitCode = code ?? 0; void mongo.stop({ doCleanup: true, force: true }) })
