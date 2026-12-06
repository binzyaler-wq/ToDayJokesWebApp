const ALLOWED_ROLES = ['seller', 'buyer', 'transporter', 'admin']

function validateRegistration(body = {}) {
  const errors = []

  if (!body.email) errors.push('email is required')
  if (!body.password) errors.push('password is required')
  if (!body.role) errors.push('role is required')
  if (!body.full_name) errors.push('full_name is required')
  if (body.role && !ALLOWED_ROLES.includes(String(body.role).toLowerCase())) {
    errors.push('invalid user role')
  }

  return errors
}

function validateLogin(body = {}) {
  const errors = []
  if (!body.email) errors.push('email is required')
  if (!body.password) errors.push('password is required')
  return errors
}

export { ALLOWED_ROLES, validateRegistration, validateLogin }
