-- SSAM PostgreSQL starter schema. Review and migrate in a development database first.
CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  role VARCHAR(30) NOT NULL CHECK (role IN ('seller','buyer','transporter','admin')),
  full_name VARCHAR(160) NOT NULL,
  phone VARCHAR(40),
  country_code CHAR(2),
  is_verified BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(20) NOT NULL DEFAULT 'active' CHECK (status IN ('active','suspended','pending')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE seller_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  business_name VARCHAR(180),
  seller_type VARCHAR(30) NOT NULL CHECK (seller_type IN ('farmer','cooperative','supplier','company')),
  state_name VARCHAR(100) NOT NULL,
  county_name VARCHAR(100),
  locality VARCHAR(120),
  description TEXT
);

CREATE TABLE buyer_profiles (
  user_id UUID PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  organization_name VARCHAR(180),
  buyer_country VARCHAR(100) NOT NULL,
  buyer_type VARCHAR(30)
);

CREATE TABLE product_categories (
  id BIGSERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL UNIQUE,
  is_active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE product_listings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id UUID NOT NULL REFERENCES users(id),
  category_id BIGINT REFERENCES product_categories(id),
  title VARCHAR(180) NOT NULL,
  description TEXT NOT NULL,
  origin_state VARCHAR(100) NOT NULL,
  origin_county VARCHAR(100),
  quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
  unit VARCHAR(30) NOT NULL,
  price_mode VARCHAR(20) NOT NULL CHECK (price_mode IN ('fixed','negotiable','on_request')),
  price_amount NUMERIC(14,2),
  currency_code CHAR(3),
  price_unit VARCHAR(30),
  quality_details TEXT,
  available_from DATE,
  status VARCHAR(30) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CHECK ((price_mode = 'on_request' AND price_amount IS NULL) OR
         (price_mode IN ('fixed','negotiable') AND price_amount IS NOT NULL AND currency_code IS NOT NULL))
);

CREATE TABLE listing_images (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES product_listings(id) ON DELETE CASCADE,
  image_url TEXT NOT NULL,
  alt_text VARCHAR(200),
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE inquiries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES product_listings(id),
  buyer_id UUID NOT NULL REFERENCES users(id),
  message TEXT NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'open',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (listing_id, buyer_id)
);

CREATE TABLE offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  inquiry_id UUID NOT NULL REFERENCES inquiries(id) ON DELETE CASCADE,
  proposed_by UUID NOT NULL REFERENCES users(id),
  amount NUMERIC(14,2) NOT NULL CHECK (amount > 0),
  currency_code CHAR(3) NOT NULL,
  quantity NUMERIC(14,3) NOT NULL CHECK (quantity > 0),
  unit VARCHAR(30) NOT NULL,
  terms TEXT,
  status VARCHAR(20) NOT NULL DEFAULT 'pending',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE purchase_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id UUID NOT NULL REFERENCES product_listings(id),
  buyer_id UUID NOT NULL REFERENCES users(id),
  requested_quantity NUMERIC(14,3) NOT NULL CHECK (requested_quantity > 0),
  unit VARCHAR(30) NOT NULL,
  message TEXT,
  status VARCHAR(25) NOT NULL DEFAULT 'submitted',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  purchase_request_id UUID UNIQUE REFERENCES purchase_requests(id),
  seller_id UUID NOT NULL REFERENCES users(id),
  buyer_id UUID NOT NULL REFERENCES users(id),
  agreed_amount NUMERIC(14,2),
  currency_code CHAR(3),
  status VARCHAR(30) NOT NULL DEFAULT 'awaiting_agreement',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO product_categories(name) VALUES
 ('Grains'), ('Legumes'), ('Oilseeds'), ('Fruits'), ('Vegetables'), ('Roots & tubers')
ON CONFLICT (name) DO NOTHING;

CREATE INDEX idx_listings_status_created ON product_listings(status, created_at DESC);
CREATE INDEX idx_listings_origin ON product_listings(origin_state, origin_county);
CREATE INDEX idx_inquiries_buyer ON inquiries(buyer_id, created_at DESC);
