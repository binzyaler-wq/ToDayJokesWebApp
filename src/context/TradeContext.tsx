import { createContext, useContext, useState, type ReactNode } from 'react'
import { products as initialSeedProducts } from '../data/products'

export type ListingItem = {
  id: string
  seller_id: string
  seller_name: string
  title: string
  category: string
  origin_state: string
  origin_county: string
  quantity: string
  unit: string
  price_mode: 'fixed' | 'negotiable' | 'on_request'
  price_display: string
  quality_details: string
  image: string
  tag: string
  status: 'active' | 'draft'
  created_at: string
}

export type MessageItem = {
  id: string
  sender_id: string
  sender_name: string
  sender_role: 'seller' | 'buyer'
  body: string
  created_at: string
}

export type InquiryThread = {
  id: string
  listing_id: string
  listing_title: string
  seller_id: string
  seller_name: string
  buyer_id: string
  buyer_name: string
  buyer_country: string
  status: 'open' | 'quoted' | 'closed'
  messages: MessageItem[]
  created_at: string
}

export type OrderItem = {
  id: string
  listing_id: string
  listing_title: string
  seller_id: string
  seller_name: string
  buyer_id: string
  buyer_name: string
  requested_quantity: string
  agreed_amount: string
  currency_code: string
  status: 'submitted' | 'awaiting_agreement' | 'confirmed' | 'in_transit' | 'delivered' | 'cancelled'
  notes: string
  created_at: string
}

type TradeContextValue = {
  listings: ListingItem[]
  inquiries: InquiryThread[]
  orders: OrderItem[]
  addListing: (listing: Omit<ListingItem, 'id' | 'created_at'>) => void
  startOrReplyInquiry: (params: {
    listing: ListingItem
    buyer_id: string
    buyer_name: string
    buyer_country: string
    sender_id: string
    sender_name: string
    sender_role: 'seller' | 'buyer'
    body: string
  }) => void
  replyToInquiry: (params: {
    inquiry_id: string
    sender_id: string
    sender_name: string
    sender_role: 'seller' | 'buyer'
    body: string
  }) => void
  createPurchaseRequest: (params: {
    listing: ListingItem
    buyer_id: string
    buyer_name: string
    requested_quantity: string
    agreed_amount: string
    currency_code: string
    notes: string
  }) => void
  updateOrderStatus: (orderId: string, status: OrderItem['status']) => void
}

const LISTINGS_KEY = 'ssam_listings_v1'
const INQUIRIES_KEY = 'ssam_inquiries_v1'
const ORDERS_KEY = 'ssam_orders_v1'

const SEED_LISTINGS: ListingItem[] = initialSeedProducts.map((p) => ({
  id: `seed-${p.id}`,
  seller_id: 'demo-seller-1',
  seller_name: 'Equatoria Harvest Cooperative',
  title: p.name,
  category: p.category,
  origin_state: p.origin,
  origin_county: '',
  quantity: p.quantity,
  unit: p.unit,
  price_mode: p.price === 'Negotiable' ? 'negotiable' : 'on_request',
  price_display: p.price,
  quality_details: 'Cleaned, export-grade moisture standards verified at origin.',
  image: p.image,
  tag: p.tag,
  status: 'active',
  created_at: new Date().toISOString()
}))

const TradeContext = createContext<TradeContextValue | undefined>(undefined)

export function TradeProvider({ children }: { children: ReactNode }) {
  const [listings, setListings] = useState<ListingItem[]>(() => {
    try {
      const saved = localStorage.getItem(LISTINGS_KEY)
      return saved ? (JSON.parse(saved) as ListingItem[]) : SEED_LISTINGS
    } catch {
      return SEED_LISTINGS
    }
  })

  const [inquiries, setInquiries] = useState<InquiryThread[]>(() => {
    try {
      const saved = localStorage.getItem(INQUIRIES_KEY)
      return saved ? (JSON.parse(saved) as InquiryThread[]) : []
    } catch {
      return []
    }
  })

  const [orders, setOrders] = useState<OrderItem[]>(() => {
    try {
      const saved = localStorage.getItem(ORDERS_KEY)
      return saved ? (JSON.parse(saved) as OrderItem[]) : []
    } catch {
      return []
    }
  })

  const saveListings = (next: ListingItem[]) => {
    setListings(next)
    localStorage.setItem(LISTINGS_KEY, JSON.stringify(next))
  }

  const saveInquiries = (next: InquiryThread[]) => {
    setInquiries(next)
    localStorage.setItem(INQUIRIES_KEY, JSON.stringify(next))
  }

  const saveOrders = (next: OrderItem[]) => {
    setOrders(next)
    localStorage.setItem(ORDERS_KEY, JSON.stringify(next))
  }

  const addListing = (listing: Omit<ListingItem, 'id' | 'created_at'>) => {
    const created: ListingItem = {
      ...listing,
      id: crypto.randomUUID(),
      created_at: new Date().toISOString()
    }
    saveListings([created, ...listings])
  }

  const startOrReplyInquiry: TradeContextValue['startOrReplyInquiry'] = ({
    listing,
    buyer_id,
    buyer_name,
    buyer_country,
    sender_id,
    sender_name,
    sender_role,
    body
  }) => {
    const newMessage: MessageItem = {
      id: crypto.randomUUID(),
      sender_id,
      sender_name,
      sender_role,
      body: body.trim(),
      created_at: new Date().toISOString()
    }

    const existing = inquiries.find(
      (inq) => inq.listing_id === listing.id && inq.buyer_id === buyer_id
    )

    if (existing) {
      const updated = inquiries.map((inq) =>
        inq.id === existing.id
          ? { ...inq, messages: [...inq.messages, newMessage] }
          : inq
      )
      saveInquiries(updated)
      return
    }

    const thread: InquiryThread = {
      id: crypto.randomUUID(),
      listing_id: listing.id,
      listing_title: listing.title,
      seller_id: listing.seller_id,
      seller_name: listing.seller_name,
      buyer_id,
      buyer_name,
      buyer_country,
      status: 'open',
      messages: [newMessage],
      created_at: new Date().toISOString()
    }

    saveInquiries([thread, ...inquiries])
  }

  const replyToInquiry: TradeContextValue['replyToInquiry'] = ({
    inquiry_id,
    sender_id,
    sender_name,
    sender_role,
    body
  }) => {
    const newMessage: MessageItem = {
      id: crypto.randomUUID(),
      sender_id,
      sender_name,
      sender_role,
      body: body.trim(),
      created_at: new Date().toISOString()
    }

    const updated = inquiries.map((inq) =>
      inq.id === inquiry_id
        ? {
            ...inq,
            status: sender_role === 'seller' ? ('quoted' as const) : inq.status,
            messages: [...inq.messages, newMessage]
          }
        : inq
    )
    saveInquiries(updated)
  }

  const createPurchaseRequest: TradeContextValue['createPurchaseRequest'] = ({
    listing,
    buyer_id,
    buyer_name,
    requested_quantity,
    agreed_amount,
    currency_code,
    notes
  }) => {
    const order: OrderItem = {
      id: crypto.randomUUID(),
      listing_id: listing.id,
      listing_title: listing.title,
      seller_id: listing.seller_id,
      seller_name: listing.seller_name,
      buyer_id,
      buyer_name,
      requested_quantity,
      agreed_amount: agreed_amount || 'To be agreed',
      currency_code: currency_code || 'USD',
      status: 'submitted',
      notes: notes.trim(),
      created_at: new Date().toISOString()
    }
    saveOrders([order, ...orders])
  }

  const updateOrderStatus = (orderId: string, status: OrderItem['status']) => {
    const updated = orders.map((order) =>
      order.id === orderId ? { ...order, status } : order
    )
    saveOrders(updated)
  }

  return (
    <TradeContext.Provider
      value={{
        listings,
        inquiries,
        orders,
        addListing,
        startOrReplyInquiry,
        replyToInquiry,
        createPurchaseRequest,
        updateOrderStatus
      }}
    >
      {children}
    </TradeContext.Provider>
  )
}

export function useTrade() {
  const ctx = useContext(TradeContext)
  if (!ctx) {
    throw new Error('useTrade must be used inside a TradeProvider')
  }
  return ctx
}