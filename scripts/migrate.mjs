import { readdir, readFile } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { Pool } from '@neondatabase/serverless'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const root = path.resolve(__dirname, '..')
const migrationsDir = path.join(root, 'db', 'migrations')
const seedPath = path.join(root, 'db', 'seed.sql')

const connectionString = process.env.DATABASE_URL_UNPOOLED || process.env.DATABASE_URL
if (!connectionString) {
  console.error('Нужна DATABASE_URL или DATABASE_URL_UNPOOLED')
  process.exit(1)
}

const pool = new Pool({ connectionString })
const doSeed = process.argv.includes('--seed')

async function ensureMigrationsTable(client) {
  await client.query(`
    create table if not exists schema_migrations (
      id text primary key,
      applied_at timestamptz not null default now()
    )
  `)
}

async function appliedSet(client) {
  const { rows } = await client.query('select id from schema_migrations')
  return new Set(rows.map((r) => r.id))
}

async function applyFile(client, id, sqlText) {
  await client.query('begin')
  try {
    await client.query(sqlText)
    await client.query('insert into schema_migrations (id) values ($1)', [id])
    await client.query('commit')
    console.log('ok:', id)
  } catch (err) {
    await client.query('rollback')
    throw err
  }
}

async function main() {
  const client = await pool.connect()
  try {
    await ensureMigrationsTable(client)
    const done = await appliedSet(client)
    const files = (await readdir(migrationsDir))
      .filter((f) => f.endsWith('.sql'))
      .sort()

    for (const file of files) {
      if (done.has(file)) {
        console.log('skip:', file)
        continue
      }
      const sqlText = await readFile(path.join(migrationsDir, file), 'utf8')
      await applyFile(client, file, sqlText)
    }

    if (doSeed) {
      const seedId = 'seed.sql'
      if (done.has(seedId)) {
        console.log('skip:', seedId)
      } else {
        const sqlText = await readFile(seedPath, 'utf8')
        await applyFile(client, seedId, sqlText)
      }
    }
  } finally {
    client.release()
    await pool.end()
  }
}

main().catch((err) => {
  console.error(err)
  process.exit(1)
})
