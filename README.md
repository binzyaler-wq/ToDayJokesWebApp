# ToDayJokesWebApp

This repository contains the original ASP.NET Core jokes application and a South Sudan Agricultural Marketplace (SSAM) React application.

## South Sudan Agricultural Marketplace (SSAM)

A web-first marketplace concept connecting agricultural farmers and suppliers in South Sudan with international buyers.

## Technology
- Frontend: React + TypeScript + Vite
- Styling: plain CSS starter (easy to replace with Tailwind CSS)
- Backend (next phase): Node.js + Express REST API
- Database (next phase): PostgreSQL

## Requirements
- Node.js (LTS) and npm
- VS Code
- PostgreSQL (needed in the database phase)

## Run the website
Open this folder in VS Code, then run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite, usually http://localhost:5173.

## Current status
This ZIP is a runnable frontend foundation with a responsive homepage and sample product data. It is not yet a production marketplace: authentication, live database access, messaging, payments, logistics, verification and admin operations are planned for later phases.

## Important architecture and trade rules
- The browser frontend must call a secure backend API. Never connect the browser directly to PostgreSQL.
- Never put database passwords, JWT signing secrets, or privileged service keys in frontend code.
- SSAM facilitates discovery, communication, negotiation and purchase requests. It does not itself guarantee export permits, certification, customs clearance, payment settlement, shipping, insurance or delivery.
- Product prices must include a currency code. Support fixed, negotiable and price-on-request listings.
- Seller locations should use South Sudan state/county/locality fields; validate administrative names before production.
- Buyers should be able to select their country outside South Sudan.

## Suggested next phases
1. Confirm requirements and roles.
2. Finalize use cases, ERD and data validation rules.
3. Implement PostgreSQL schema and seed data.
4. Build Node.js/Express API with validation and authentication.
5. Connect frontend to API.
6. Add listing images, messaging, offers, purchase requests and order tracking.
7. Add admin tools, security checks, tests and deployment.
