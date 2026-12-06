import 'dotenv/config'
import pg from 'pg'

if (!process.env.DATABASE_URL) {
  throw new Error('Missing DATABASE_URL in environment variables.')
}

const pool = new pg.Pool({
  connectionString: process.env.DATABASE_URL
})

pool.on('error', (error) => {
  console.error('Unexpected PostgreSQL pool error:', error)
})

export default pool
