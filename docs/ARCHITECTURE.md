# Recommended Website Architecture

```text
React + TypeScript browser website
             |
          HTTPS REST
             |
      Node.js + Express API
        /      |       \
 Auth & RBAC  Services  Validation
             |
         PostgreSQL
             |
  Object storage for listing images
```

The frontend must never connect directly to PostgreSQL. All data access goes through the backend API. Keep database credentials, JWT signing keys and privileged storage keys on the server only.

## Initial API outline
- POST /api/auth/register
- POST /api/auth/login
- GET /api/categories
- GET /api/listings
- POST /api/listings
- GET /api/listings/:id
- POST /api/listings/:id/inquiries
- GET /api/conversations
- POST /api/conversations/:id/messages
- POST /api/purchase-requests
- GET /api/orders
- PATCH /api/orders/:id/status
- GET /api/admin/reports
