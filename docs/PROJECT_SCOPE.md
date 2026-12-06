# SSAM Website — Scope and Requirements

## User roles
- Seller/farmer: individual farmer, cooperative or agricultural supplier based in South Sudan.
- International buyer: buyer based outside South Sudan.
- Transport provider: optional partner who can respond to transport coordination requests.
- Administrator: reviews reports, manages users/listings and maintains platform integrity.

## Core functional requirements
1. Register, sign in and maintain role-specific profiles.
2. Sellers create, edit, pause and remove product listings.
3. Listings include category, description, origin in South Sudan, quantity, unit, quality/specification, availability and pricing mode.
4. Buyers browse, search and filter listings.
5. Buyers view seller profiles and submit inquiries.
6. Buyers and sellers exchange messages and negotiate offers.
7. Buyers submit purchase requests; sellers accept, reject or counter.
8. Parties track agreed order milestones.
9. Users report suspicious listings or conduct.
10. Administrators review reports and moderate accounts/listings.

## Non-functional requirements
- Responsive and accessible interface for desktop, tablet and mobile browsers.
- Secure authentication, authorization and server-side validation.
- HTTPS in production; secrets kept outside frontend source.
- Database backups, audit events for administrative actions and error logging.
- Clear currency code, units and timestamps on trade information.

## Business rules
- Seller business/farm location must be in South Sudan.
- Buyer country must be outside South Sudan for the international-buyer role.
- Price mode is fixed, negotiable or on-request; a numeric amount must not be fabricated for on-request listings.
- Every numeric price stores a currency code and pricing unit.
- Listing status: draft, pending_review, active, paused, rejected, sold_out, archived.
- SSAM does not certify quality, guarantee payment, issue export permits, clear customs or guarantee transport/delivery.

## Out of scope for initial release
- Holding or transferring customer funds.
- Automatic customs/export permit issuance.
- Guaranteeing certification, shipping, insurance or delivery.
- Live foreign-exchange conversion unless a trusted dated rate source is integrated.
