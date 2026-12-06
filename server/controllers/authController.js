import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import pool from '../config/database.js'
import { JWT_SECRET } from '../middleware/auth.js'
import { getHydratedUser } from '../services/userService.js'
import { sendError } from '../utils/responses.js'
import { validateLogin, validateRegistration } from '../validators/auth.js'

async function register(req, res) {
  const errors = validateRegistration(req.body)
  if (errors.length) return sendError(res, 400, 'Validation failed', errors)

  const { email, password, role, full_name, phone, country_code, seller_profile, buyer_profile } =
    req.body
  const normalizedEmail = String(email).trim().toLowerCase()
  const normalizedRole = String(role).trim().toLowerCase()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')
    const existing = await client.query('SELECT id FROM users WHERE email = $1', [normalizedEmail])

    if (existing.rows.length) {
      await client.query('ROLLBACK')
      return sendError(res, 409, 'An account with this email already exists.')
    }

    const password_hash = await bcrypt.hash(String(password), 10)
    const inserted = await client.query(
      `INSERT INTO users (email, password_hash, role, full_name, phone, country_code)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id`,
      [
        normalizedEmail,
        password_hash,
        normalizedRole,
        String(full_name).trim(),
        phone ? String(phone).trim() : null,
        country_code ? String(country_code).trim().toUpperCase().slice(0, 2) : null
      ]
    )
    const userId = inserted.rows[0].id

    if (normalizedRole === 'seller' && seller_profile) {
      await client.query(
        `INSERT INTO seller_profiles
         (user_id, business_name, seller_type, state_name, county_name, locality, description)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [
          userId,
          seller_profile.business_name || null,
          seller_profile.seller_type || 'farmer',
          seller_profile.state_name || 'Central Equatoria',
          seller_profile.county_name || null,
          seller_profile.locality || null,
          seller_profile.description || null
        ]
      )
    }

    if (normalizedRole === 'buyer' && buyer_profile) {
      await client.query(
        `INSERT INTO buyer_profiles
         (user_id, organization_name, buyer_country, buyer_type)
         VALUES ($1, $2, $3, $4)`,
        [
          userId,
          buyer_profile.organization_name || null,
          buyer_profile.buyer_country || 'International',
          buyer_profile.buyer_type || 'importer'
        ]
      )
    }

    await client.query('COMMIT')
    const user = await getHydratedUser(userId)
    const token = jwt.sign(
      { id: user.id, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.status(201).json({ token, user })
  } catch (error) {
    await client.query('ROLLBACK')
    console.error('Register error:', error)
    return sendError(res, 500, 'Failed to register user.')
  } finally {
    client.release()
  }
}

async function login(req, res) {
  const errors = validateLogin(req.body)
  if (errors.length) return sendError(res, 400, 'Validation failed', errors)

  try {
    const result = await pool.query(
      `SELECT id, email, password_hash, role, full_name
       FROM users
       WHERE email = $1`,
      [String(req.body.email).trim().toLowerCase()]
    )
    const account = result.rows[0]

    if (!account || !(await bcrypt.compare(String(req.body.password), account.password_hash))) {
      return sendError(res, 401, 'Invalid email or password.')
    }

    const user = await getHydratedUser(account.id)
    const token = jwt.sign(
      { id: user.id, role: user.role, full_name: user.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.json({ token, user })
  } catch (error) {
    console.error('Login error:', error)
    return sendError(res, 500, 'Failed to log in.')
  }
}

async function me(req, res) {
  try {
    const user = await getHydratedUser(req.user.id)
    if (!user) return sendError(res, 404, 'User not found.')
    return res.json({ user })
  } catch (error) {
    console.error('Get current user error:', error)
    return sendError(res, 500, 'Failed to load user.')
  }
}

export { register, login, me }
