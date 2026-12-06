import pool from '../config/database.js'

async function getHydratedUser(userId) {
  const userResult = await pool.query(
    `SELECT id, email, role, full_name, phone, country_code, is_verified, status, created_at
     FROM users
     WHERE id = $1`,
    [userId]
  )

  const baseUser = userResult.rows[0]
  if (!baseUser) return null

  let seller_profile = null
  let buyer_profile = null

  if (baseUser.role === 'seller') {
    const result = await pool.query(
      `SELECT business_name, seller_type, state_name, county_name, locality, description
       FROM seller_profiles
       WHERE user_id = $1`,
      [userId]
    )
    seller_profile = result.rows[0] || null
  }

  if (baseUser.role === 'buyer') {
    const result = await pool.query(
      `SELECT organization_name, buyer_country, buyer_type
       FROM buyer_profiles
       WHERE user_id = $1`,
      [userId]
    )
    buyer_profile = result.rows[0] || null
  }

  return { ...baseUser, seller_profile, buyer_profile }
}

export { getHydratedUser }
