import jwt from 'jsonwebtoken'

const JWT_SECRET = process.env.JWT_SECRET || 'ssam_dev_secret_key_change_in_prod'

function requireAuth(req, res, next) {
  const authorization = req.headers.authorization || ''
  const token = authorization.startsWith('Bearer ')
    ? authorization.slice(7)
    : null

  if (!token) {
    return res.status(401).json({ error: 'Authentication token required.' })
  }

  try {
    req.user = jwt.verify(token, JWT_SECRET)
    return next()
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token.' })
  }
}

export { requireAuth, JWT_SECRET }
