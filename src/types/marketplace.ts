export type UserRole = 'seller' | 'buyer' | 'transporter' | 'admin'

export interface User {
  id: number
  email: string
  role: UserRole
  full_name: string
  phone?: string | null
  country_code?: string | null
  is_verified?: boolean
  status?: string
  seller_profile?: SellerProfile | null
  buyer_profile?: BuyerProfile | null
}

export interface SellerProfile {
  business_name?: string
  seller_type: 'farmer' | 'cooperative' | 'supplier'
  state_name: string
  county_name?: string
  locality?: string
  description?: string
}

export interface BuyerProfile {
  organization_name?: string
  buyer_country: string
  buyer_type: 'importer' | 'distributor' | 'institution' | 'retailer'
}

export interface Listing {
  id: number
  title: string
  category: string
  quantity: number
  unit: string
  price_amount?: number | null
  currency_code: string
  price_type: 'fixed' | 'negotiable' | 'request'
  status: string
  location_state?: string
  location_county?: string
}
