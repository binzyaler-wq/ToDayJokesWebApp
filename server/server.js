import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import bcrypt from 'bcryptjs'
import jwt from 'jsonwebtoken'
import './config/database.js'

const app = express()
const PORT = Number(process.env.PORT) || 5000
const JWT_SECRET = process.env.JWT_SECRET || 'ssam_dev_secret_key_change_in_prod'
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || 'http://localhost:5173'

if (!process.env.DATABASE_URL) {
  console.error('Missing DATABASE_URL in environment variables.')
  process.exit(1)
}

const pool = (await import('./config/database.js')).default

pool.on('error', (err) => {
  console.error('Unexpected PostgreSQL pool error:', err)
})

app.use(helmet())
app.use(
  cors({
    origin: CLIENT_ORIGIN,
    credentials: true
  })
)
app.use(express.json())

function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null

  if (!token) {
    return res.status(401).json({ error: 'Authentication token required.' })
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET)
    req.user = decoded
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' })
  }
}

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
    const sp = await pool.query(
      `SELECT business_name, seller_type, state_name, county_name, locality, description
       FROM seller_profiles
       WHERE user_id = $1`,
      [userId]
    )
    seller_profile = sp.rows[0] || null
  }

  if (baseUser.role === 'buyer') {
    const bp = await pool.query(
      `SELECT organization_name, buyer_country, buyer_type
       FROM buyer_profiles
       WHERE user_id = $1`,
      [userId]
    )
    buyer_profile = bp.rows[0] || null
  }

  return {
    ...baseUser,
    seller_profile,
    buyer_profile
  }
}

// Health check
app.get('/api/health', async (_req, res) => {
  try {
    await pool.query('SELECT 1')
    return res.json({
      ok: true,
      service: 'SSAM API',
      database: 'connected'
    })
  } catch (err) {
    console.error('Healthcheck DB error:', err)
    return res.status(500).json({
      ok: false,
      service: 'SSAM API',
      database: 'disconnected',
      error: err.message
    })
  }
})

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  const {
    email,
    password,
    role,
    full_name,
    phone,
    country_code,
    seller_profile,
    buyer_profile
  } = req.body || {}

  if (!email || !password || !role || !full_name) {
    return res.status(400).json({
      error: 'email, password, role, and full_name are required.'
    })
  }

  const normalizedRole = String(role).toLowerCase()
  if (!['seller', 'buyer', 'transporter', 'admin'].includes(normalizedRole)) {
    return res.status(400).json({ error: 'Invalid user role.' })
  }

  const normalizedEmail = String(email).trim().toLowerCase()
  const client = await pool.connect()

  try {
    await client.query('BEGIN')

    const existing = await client.query('SELECT id FROM users WHERE email = $1', [
      normalizedEmail
    ])
    if (existing.rows.length > 0) {
      await client.query('ROLLBACK')
      return res.status(409).json({ error: 'An account with this email already exists.' })
    }

    const password_hash = await bcrypt.hash(String(password), 10)
    const insertedUser = await client.query(
      `INSERT INTO users (email, password_hash, role, full_name, phone, country_code)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, role, full_name`,
      [
        normalizedEmail,
        password_hash,
        normalizedRole,
        String(full_name).trim(),
        phone ? String(phone).trim() : null,
        country_code ? String(country_code).trim().toUpperCase().slice(0, 2) : null
      ]
    )

    const userId = insertedUser.rows[0].id

    if (normalizedRole === 'seller' && seller_profile) {
      await client.query(
        `INSERT INTO seller_profiles (user_id, business_name, seller_type, state_name, county_name, locality, description)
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
        `INSERT INTO buyer_profiles (user_id, organization_name, buyer_country, buyer_type)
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

    const hydratedUser = await getHydratedUser(userId)
    const token = jwt.sign(
      { id: hydratedUser.id, role: hydratedUser.role, full_name: hydratedUser.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.status(201).json({ token, user: hydratedUser })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Register error:', err)
    return res.status(500).json({ error: 'Failed to register user.' })
  } finally {
    client.release()
  }
})

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {}
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required.' })
  }

  try {
    const result = await pool.query(
      'SELECT id, password_hash, status FROM users WHERE email = $1',
      [String(email).trim().toLowerCase()]
    )

    const row = result.rows[0]
    if (!row) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    if (row.status !== 'active') {
      return res.status(403).json({ error: `Account status is ${row.status}.` })
    }

    const passwordValid = await bcrypt.compare(String(password), row.password_hash)
    if (!passwordValid) {
      return res.status(401).json({ error: 'Invalid email or password.' })
    }

    const hydratedUser = await getHydratedUser(row.id)
    const token = jwt.sign(
      { id: hydratedUser.id, role: hydratedUser.role, full_name: hydratedUser.full_name },
      JWT_SECRET,
      { expiresIn: '7d' }
    )

    return res.json({ token, user: hydratedUser })
  } catch (err) {
    console.error('Login error:', err)
    return res.status(500).json({ error: 'Failed to sign in.' })
  }
})

// Auth: Current session
app.get('/api/auth/me', requireAuth, async (req, res) => {
  try {
    const hydratedUser = await getHydratedUser(req.user.id)
    if (!hydratedUser) {
      return res.status(404).json({ error: 'User not found.' })
    }
    return res.json({ user: hydratedUser })
  } catch (err) {
    console.error('Auth me error:', err)
    return res.status(500).json({ error: 'Failed to load profile.' })
  }
})

// Listings: List active listings
app.get('/api/listings', async (req, res) => {
  const { category, search } = req.query

  try {
    const values = []
    const conditions = ["l.status = 'active'"]

    if (category && category !== 'All products') {
      values.push(String(category))
      conditions.push(`c.name = $${values.length}`)
    }

    if (search && String(search).trim()) {
      values.push(`%${String(search).trim()}%`)
      const idx = values.length
      conditions.push(
        `(l.title ILIKE $${idx} OR l.origin_state ILIKE $${idx} OR COALESCE(l.origin_county, '') ILIKE $${idx} OR COALESCE(c.name, '') ILIKE $${idx})`
      )
    }

    const query = `
      SELECT
        l.*,
        c.name AS category_name,
        u.full_name AS seller_full_name,
        sp.business_name AS seller_business_name
      FROM product_listings l
      LEFT JOIN product_categories c ON c.id = l.category_id
      JOIN users u ON u.id = l.seller_id
      LEFT JOIN seller_profiles sp ON sp.user_id = l.seller_id
      WHERE ${conditions.join(' AND ')}
      ORDER BY l.created_at DESC
    `

    const result = await pool.query(query, values)
    return res.json({ listings: result.rows })
  } catch (err) {
    console.error('Get listings error:', err)
    return res.status(500).json({ error: 'Failed to fetch listings.' })
  }
})

// Listings: Create listing (Seller/Admin)
app.post('/api/listings', requireAuth, async (req, res) => {
  if (!['seller', 'admin'].includes(req.user.role)) {
    return res.status(403).json({ error: 'Only sellers can publish harvest listings.' })
  }

  const {
    title,
    category,
    description,
    origin_state,
    origin_county,
    quantity,
    unit,
    price_mode,
    price_amount,
    currency_code,
    price_unit,
    quality_details,
    available_from,
    status
  } = req.body || {}

  if (!title || !origin_state || !quantity || !unit) {
    return res.status(400).json({
      error: 'title, origin_state, quantity, and unit are required.'
    })
  }

  const resolvedPriceMode = ['fixed', 'negotiable', 'on_request'].includes(price_mode)
    ? price_mode
    : 'negotiable'

  const resolvedPriceAmount =
    resolvedPriceMode === 'on_request'
      ? null
      : Number(price_amount) > 0
        ? Number(price_amount)
        : 100

  const resolvedCurrency =
    resolvedPriceMode === 'on_request'
      ? null
      : (currency_code || 'USD').toUpperCase().slice(0, 3)

  try {
    let categoryId = null
    if (category) {
      const catRes = await pool.query(
        'SELECT id FROM product_categories WHERE LOWER(name) = LOWER($1)',
        [String(category).trim()]
      )
      categoryId = catRes.rows[0]?.id ?? null
    }

    const inserted = await pool.query(
      `INSERT INTO product_listings (
        seller_id, category_id, title, description, origin_state, origin_county,
        quantity, unit, price_mode, price_amount, currency_code, price_unit,
        quality_details, available_from, status
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
      RETURNING *`,
      [
        req.user.id,
        categoryId,
        String(title).trim(),
        description ? String(description).trim() : `${String(title).trim()} sourced in South Sudan.`,
        String(origin_state).trim(),
        origin_county ? String(origin_county).trim() : null,
        Number(quantity),
        String(unit).trim(),
        resolvedPriceMode,
        resolvedPriceAmount,
        resolvedCurrency,
        price_unit ? String(price_unit).trim() : String(unit).trim(),
        quality_details ? String(quality_details).trim() : null,
        available_from || null,
        status === 'draft' ? 'draft' : 'active'
      ]
    )

    return res.status(201).json({ listing: inserted.rows[0] })
  } catch (err) {
    console.error('Create listing error:', err)
    return res.status(500).json({ error: 'Failed to create listing.' })
  }
})

// Inquiries: List threads for current user + messages
app.get('/api/inquiries', requireAuth, async (req, res) => {
  try {
    const threadsResult = await pool.query(
      `SELECT
        i.id,
        i.listing_id,
        i.buyer_id,
        i.status,
        i.created_at,
        l.title AS listing_title,
        l.seller_id,
        buyer.full_name AS buyer_name,
        COALESCE(bp.buyer_country, buyer.country_code, 'International') AS buyer_country,
        COALESCE(sp.business_name, seller.full_name) AS seller_name
       FROM inquiries i
       JOIN product_listings l ON l.id = i.listing_id
       JOIN users buyer ON buyer.id = i.buyer_id
       LEFT JOIN buyer_profiles bp ON bp.user_id = i.buyer_id
       JOIN users seller ON seller.id = l.seller_id
       LEFT JOIN seller_profiles sp ON sp.user_id = l.seller_id
       WHERE i.buyer_id = $1 OR l.seller_id = $1
       ORDER BY i.created_at DESC`,
      [req.user.id]
    )

    const threads = threadsResult.rows
    if (threads.length === 0) {
      return res.json({ inquiries: [] })
    }

    const inquiryIds = threads.map((t) => t.id)
    const msgsResult = await pool.query(
      `SELECT
        m.id,
        m.inquiry_id,
        m.sender_id,
        m.body,
        m.created_at,
        u.full_name AS sender_name,
        u.role AS sender_role
       FROM inquiry_messages m
       JOIN users u ON u.id = m.sender_id
       WHERE m.inquiry_id = ANY($1::uuid[])
       ORDER BY m.created_at ASC`,
      [inquiryIds]
    )

    const messagesByInquiry = new Map()
    for (const msg of msgsResult.rows) {
      const list = messagesByInquiry.get(msg.inquiry_id) || []
      list.push(msg)
      messagesByInquiry.set(msg.inquiry_id, list)
    }

    const hydrated = threads.map((t) => ({
      ...t,
      messages: messagesByInquiry.get(t.id) || []
    }))

    return res.json({ inquiries: hydrated })
  } catch (err) {
    console.error('Get inquiries error:', err)
    return res.status(500).json({ error: 'Failed to load inquiries.' })
  }
})

// Inquiries: Start or append message on a listing
app.post('/api/inquiries', requireAuth, async (req, res) => {
  const { listing_id, message } = req.body || {}
  if (!listing_id || !message || !String(message).trim()) {
    return res.status(400).json({ error: 'listing_id and message are required.' })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const listingRes = await client.query(
      'SELECT id, seller_id FROM product_listings WHERE id = $1',
      [listing_id]
    )
    if (listingRes.rows.length === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Listing not found in database.' })
    }

    let inquiryRes = await client.query(
      'SELECT id FROM inquiries WHERE listing_id = $1 AND buyer_id = $2',
      [listing_id, req.user.id]
    )

    let inquiryId = inquiryRes.rows[0]?.id
    if (!inquiryId) {
      const createdInq = await client.query(
        `INSERT INTO inquiries (listing_id, buyer_id, message, status)
         VALUES ($1, $2, $3, 'open')
         RETURNING id`,
        [listing_id, req.user.id, String(message).trim()]
      )
      inquiryId = createdInq.rows[0].id
    }

    await client.query(
      `INSERT INTO inquiry_messages (inquiry_id, sender_id, body)
       VALUES ($1, $2, $3)`,
      [inquiryId, req.user.id, String(message).trim()]
    )

    await client.query('COMMIT')
    return res.status(201).json({ inquiry_id: inquiryId })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Create inquiry error:', err)
    return res.status(500).json({ error: 'Failed to send inquiry.' })
  } finally {
    client.release()
  }
})

// Inquiries: Reply in existing thread
app.post('/api/inquiries/:id/messages', requireAuth, async (req, res) => {
  const { body } = req.body || {}
  if (!body || !String(body).trim()) {
    return res.status(400).json({ error: 'Message body is required.' })
  }

  try {
    const check = await pool.query(
      `SELECT i.id
       FROM inquiries i
       JOIN product_listings l ON l.id = i.listing_id
       WHERE i.id = $1 AND (i.buyer_id = $2 OR l.seller_id = $2)`,
      [req.params.id, req.user.id]
    )

    if (check.rows.length === 0) {
      return res.status(404).json({ error: 'Inquiry thread not found or unauthorized.' })
    }

    const inserted = await pool.query(
      `INSERT INTO inquiry_messages (inquiry_id, sender_id, body)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [req.params.id, req.user.id, String(body).trim()]
    )

    return res.status(201).json({ message: inserted.rows[0] })
  } catch (err) {
    console.error('Reply inquiry error:', err)
    return res.status(500).json({ error: 'Failed to post reply.' })
  }
})

// Orders: List purchase requests & orders for current user
app.get('/api/orders', requireAuth, async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT
        o.id,
        o.purchase_request_id,
        o.seller_id,
        o.buyer_id,
        o.agreed_amount,
        o.currency_code,
        o.status,
        o.created_at,
        pr.listing_id,
        pr.requested_quantity,
        pr.unit,
        pr.message AS notes,
        l.title AS listing_title,
        buyer.full_name AS buyer_name,
        COALESCE(sp.business_name, seller.full_name) AS seller_name
       FROM orders o
       LEFT JOIN purchase_requests pr ON pr.id = o.purchase_request_id
       LEFT JOIN product_listings l ON l.id = pr.listing_id
       JOIN users buyer ON buyer.id = o.buyer_id
       JOIN users seller ON seller.id = o.seller_id
       LEFT JOIN seller_profiles sp ON sp.user_id = o.seller_id
       WHERE o.buyer_id = $1 OR o.seller_id = $1
       ORDER BY o.created_at DESC`,
      [req.user.id]
    )

    return res.json({ orders: result.rows })
  } catch (err) {
    console.error('Get orders error:', err)
    return res.status(500).json({ error: 'Failed to load orders.' })
  }
})

// Orders: Create purchase request + order record
app.post('/api/orders', requireAuth, async (req, res) => {
  const { listing_id, requested_quantity, unit, agreed_amount, currency_code, notes } =
    req.body || {}

  if (!listing_id || !requested_quantity) {
    return res.status(400).json({
      error: 'listing_id and requested_quantity are required.'
    })
  }

  const client = await pool.connect()
  try {
    await client.query('BEGIN')

    const listingRes = await client.query(
      'SELECT id, seller_id, unit FROM product_listings WHERE id = $1',
      [listing_id]
    )
    if (listingRes.rows.length === 0) {
      await client.query('ROLLBACK')
      return res.status(404).json({ error: 'Listing not found in database.' })
    }

    const listing = listingRes.rows[0]
    const prRes = await client.query(
      `INSERT INTO purchase_requests (listing_id, buyer_id, requested_quantity, unit, message, status)
       VALUES ($1, $2, $3, $4, $5, 'submitted')
       RETURNING id`,
      [
        listing.id,
        req.user.id,
        Number(requested_quantity),
        unit || listing.unit,
        notes ? String(notes).trim() : null
      ]
    )

    const orderRes = await client.query(
      `INSERT INTO orders (purchase_request_id, seller_id, buyer_id, agreed_amount, currency_code, status)
       VALUES ($1, $2, $3, $4, $5, 'awaiting_agreement')
       RETURNING *`,
      [
        prRes.rows[0].id,
        listing.seller_id,
        req.user.id,
        agreed_amount ? Number(agreed_amount) : null,
        (currency_code || 'USD').toUpperCase().slice(0, 3)
      ]
    )

    await client.query('COMMIT')
    return res.status(201).json({ order: orderRes.rows[0] })
  } catch (err) {
    await client.query('ROLLBACK')
    console.error('Create order error:', err)
    return res.status(500).json({ error: 'Failed to create purchase request.' })
  } finally {
    client.release()
  }
})

// Orders: Update status
app.patch('/api/orders/:id/status', requireAuth, async (req, res) => {
  const { status } = req.body || {}
  const allowedStatuses = [
    'submitted',
    'awaiting_agreement',
    'confirmed',
    'in_transit',
    'delivered',
    'cancelled'
  ]

  if (!allowedStatuses.includes(status)) {
    return res.status(400).json({ error: 'Invalid order status.' })
  }

  try {
    const updated = await pool.query(
      `UPDATE orders
       SET status = $1
       WHERE id = $2 AND (buyer_id = $3 OR seller_id = $3)
       RETURNING *`,
      [status, req.params.id, req.user.id]
    )

    if (updated.rows.length === 0) {
      return res.status(404).json({ error: 'Order not found or unauthorized.' })
    }

    return res.json({ order: updated.rows[0] })
  } catch (err) {
    console.error('Update order status error:', err)
    return res.status(500).json({ error: 'Failed to update order status.' })
  }
})

app.listen(PORT, () => {
  console.log(`SSAM backend running on http://localhost:${PORT}`)
})