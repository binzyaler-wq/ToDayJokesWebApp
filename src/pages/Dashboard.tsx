import { useState, type FormEvent } from 'react'
import { Navigate, Link } from 'react-router-dom'
import {
  Package,
  MessageSquare,
  ClipboardList,
  PlusCircle,
  Send,
  MapPin,
  CheckCircle2
} from 'lucide-react'
import Header from '../components/Header'
import { useAuth } from '../context/AuthContext'
import { useTrade, type ListingItem, type OrderItem } from '../context/TradeContext'
import { categories } from '../data/products'

const SOUTH_SUDAN_STATES = [
  'Central Equatoria',
  'Eastern Equatoria',
  'Western Equatoria',
  'Jonglei',
  'Lakes',
  'Northern Bahr el Ghazal',
  'Western Bahr el Ghazal',
  'Warrap',
  'Unity',
  'Upper Nile'
]

const DEFAULT_CROP_IMAGE =
  'https://images.unsplash.com/photo-1599940824399-b87987ceb72a?auto=format&fit=crop&w=900&q=85'

export default function Dashboard() {
  const { user } = useAuth()
  const {
    listings,
    inquiries,
    orders,
    addListing,
    startOrReplyInquiry,
    replyToInquiry,
    createPurchaseRequest,
    updateOrderStatus
  } = useTrade()

  const [activeTab, setActiveTab] = useState<'overview' | 'messages' | 'orders'>('overview')

  // Seller: new listing form state
  const [title, setTitle] = useState('')
  const [category, setCategory] = useState('Oilseeds')
  const [originState, setOriginState] = useState(
    user?.seller_profile?.state_name || 'Central Equatoria'
  )
  const [originCounty, setOriginCounty] = useState(user?.seller_profile?.county_name || '')
  const [quantity, setQuantity] = useState('')
  const [unit, setUnit] = useState('metric tonnes')
  const [priceMode, setPriceMode] = useState<'fixed' | 'negotiable' | 'on_request'>('negotiable')
  const [priceDisplay, setPriceDisplay] = useState('Negotiable')
  const [qualityDetails, setQualityDetails] = useState('')
  const [listingNotice, setListingNotice] = useState('')

  // Buyer: inquiry & purchase request modal/inline state
  const [selectedListing, setSelectedListing] = useState<ListingItem | null>(null)
  const [actionMode, setActionMode] = useState<'inquiry' | 'order'>('inquiry')
  const [inquiryBody, setInquiryBody] = useState('')
  const [reqQuantity, setReqQuantity] = useState('')
  const [agreedAmount, setAgreedAmount] = useState('')
  const [currencyCode, setCurrencyCode] = useState('USD')
  const [orderNotes, setOrderNotes] = useState('')
  const [buyerFeedback, setBuyerFeedback] = useState('')

  // Messaging reply state keyed by inquiry id
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})

  if (!user) {
    return <Navigate to="/login" replace />
  }

  const isSeller = user.role === 'seller'

  const myListings = isSeller
    ? listings.filter((item) => item.seller_id === user.id || item.seller_id === 'demo-seller-1')
    : listings

  const activeListingsCount = myListings.filter((item) => item.status === 'active').length

  const myInquiries = isSeller
    ? inquiries.filter((inq) => inq.seller_id === user.id || inq.seller_id === 'demo-seller-1')
    : inquiries.filter((inq) => inq.buyer_id === user.id)

  const activeInquiryCount = myInquiries.filter((inquiry) => inquiry.status !== 'closed').length

  const myOrders = isSeller
    ? orders.filter((ord) => ord.seller_id === user.id || ord.seller_id === 'demo-seller-1')
    : orders.filter((ord) => ord.buyer_id === user.id)

  const handleCreateListing = (event: FormEvent) => {
    event.preventDefault()
    if (!title.trim() || !quantity.trim()) return

    addListing({
      seller_id: user.id,
      seller_name: user.seller_profile?.business_name || user.full_name,
      title: title.trim(),
      category,
      origin_state: originState,
      origin_county: originCounty.trim(),
      quantity: `${quantity.trim()} ${unit}`,
      unit,
      price_mode: priceMode,
      price_display:
        priceMode === 'on_request' ? 'Price on request' : priceDisplay.trim() || 'Negotiable',
      quality_details: qualityDetails.trim(),
      image: DEFAULT_CROP_IMAGE,
      tag: 'New harvest',
      status: 'active'
    })

    setTitle('')
    setQuantity('')
    setQualityDetails('')
    setListingNotice('Harvest listing published to the marketplace.')
  }

  const handleBuyerActionSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!selectedListing) return

    if (actionMode === 'inquiry') {
      if (!inquiryBody.trim()) return
      startOrReplyInquiry({
        listing: selectedListing,
        buyer_id: user.id,
        buyer_name: user.buyer_profile?.organization_name || user.full_name,
        buyer_country: user.buyer_profile?.buyer_country || 'International',
        sender_id: user.id,
        sender_name: user.full_name,
        sender_role: 'buyer',
        body: inquiryBody
      })
      setInquiryBody('')
      setBuyerFeedback('Inquiry sent! Check the Messages tab to track replies.')
    } else {
      if (!reqQuantity.trim()) return
      createPurchaseRequest({
        listing: selectedListing,
        buyer_id: user.id,
        buyer_name: user.buyer_profile?.organization_name || user.full_name,
        requested_quantity: reqQuantity.trim(),
        agreed_amount: agreedAmount.trim(),
        currency_code: currencyCode,
        notes: orderNotes
      })
      setReqQuantity('')
      setAgreedAmount('')
      setOrderNotes('')
      setBuyerFeedback('Purchase request submitted! View it in the Orders tab.')
    }

    setSelectedListing(null)
  }

  const handleSendReply = (inquiryId: string) => {
    const text = replyDrafts[inquiryId]?.trim()
    if (!text) return

    replyToInquiry({
      inquiry_id: inquiryId,
      sender_id: user.id,
      sender_name: user.full_name,
      sender_role: user.role,
      body: text
    })

    setReplyDrafts((prev) => ({ ...prev, [inquiryId]: '' }))
  }

  return (
    <>
      <Header />

      <main>
        <section className="section" style={{ paddingTop: '45px', paddingBottom: '75px' }}>
          {/* Dashboard Header */}
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'flex-end',
              flexWrap: 'wrap',
              gap: '20px',
              marginBottom: '28px'
            }}
          >
            <div>
              <span className="eyebrow">
                {isSeller ? 'SOUTH SUDAN PRODUCER WORKSPACE' : 'INTERNATIONAL BUYER WORKSPACE'}
              </span>
              <h2 style={{ fontSize: '38px', margin: '10px 0 6px' }}>
                Welcome, <em>{user.full_name}</em>
              </h2>
              <p style={{ fontSize: '12px', color: '#657269', margin: 0 }}>
                {isSeller
                  ? `${user.seller_profile?.business_name || 'Producer'} • ${user.seller_profile?.state_name || 'South Sudan'}`
                  : `${user.buyer_profile?.organization_name || 'Buyer'} • ${user.buyer_profile?.buyer_country || 'International'}`}
              </p>
            </div>

            <Link className="outline-button" to="/marketplace">
              Browse public marketplace
            </Link>
          </div>

          {/* Summary KPI Strip */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gap: '16px',
              marginBottom: '28px'
            }}
          >
            <button
              type="button"
              className="dashboard-summary-card"
              style={cardBoxStyle}
              onClick={() => setActiveTab('overview')}
              aria-label={`Open listings. ${activeListingsCount} active listings.`}
            >
              <span style={{ fontSize: '11px', color: '#657269' }}>
                {isSeller ? 'Active Harvest Listings' : 'Available South Sudan Listings'}
              </span>
              <strong style={{ display: 'block', fontSize: '26px', color: '#1d603d', marginTop: '6px' }}>
                {activeListingsCount}
              </strong>
            </button>

            <button
              type="button"
              className="dashboard-summary-card"
              style={cardBoxStyle}
              onClick={() => setActiveTab('messages')}
              aria-label={`Open trade conversations. ${activeInquiryCount} active conversations.`}
            >
              <span style={{ fontSize: '11px', color: '#657269' }}>Active Trade Conversations</span>
              <strong style={{ display: 'block', fontSize: '26px', color: '#1d603d', marginTop: '6px' }}>
                {activeInquiryCount}
              </strong>
            </button>

            <button
              type="button"
              className="dashboard-summary-card"
              style={cardBoxStyle}
              onClick={() => setActiveTab('orders')}
              aria-label={`Open purchase requests and orders. ${myOrders.length} total.`}
            >
              <span style={{ fontSize: '11px', color: '#657269' }}>Purchase Requests &amp; Orders</span>
              <strong style={{ display: 'block', fontSize: '26px', color: '#1d603d', marginTop: '6px' }}>
                {myOrders.length}
              </strong>
            </button>
          </div>

          {/* Navigation Tabs */}
          <div className="category-tabs" style={{ marginBottom: '24px' }}>
            <button
              type="button"
              className={activeTab === 'overview' ? 'selected' : ''}
              onClick={() => setActiveTab('overview')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <Package size={14} /> {isSeller ? 'My Listings & Add Harvest' : 'Source Produce'}
            </button>

            <button
              type="button"
              className={activeTab === 'messages' ? 'selected' : ''}
              onClick={() => setActiveTab('messages')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <MessageSquare size={14} /> Messages ({myInquiries.length})
            </button>

            <button
              type="button"
              className={activeTab === 'orders' ? 'selected' : ''}
              onClick={() => setActiveTab('orders')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
            >
              <ClipboardList size={14} /> Orders ({myOrders.length})
            </button>
          </div>

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && isSeller && (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '24px', alignItems: 'start' }}>
              {/* Publish Harvest Form */}
              <form onSubmit={handleCreateListing} style={{ ...cardBoxStyle, display: 'grid', gap: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1d603d', fontWeight: 700, fontSize: '14px' }}>
                  <PlusCircle size={18} /> Publish New Harvest Listing
                </div>

                {listingNotice && (
                  <p style={{ background: '#eef5ef', color: '#1d603d', padding: '9px 12px', fontSize: '11px', margin: 0 }}>
                    {listingNotice}
                  </p>
                )}

                <label style={labelStyle}>
                  <span>Product / Crop Name *</span>
                  <input
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Organic White Sesame Seeds"
                    style={inputStyle}
                  />
                </label>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <label style={labelStyle}>
                    <span>Category *</span>
                    <select value={category} onChange={(e) => setCategory(e.target.value)} style={inputStyle}>
                      {categories
                        .filter((c) => c !== 'All products')
                        .map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                    </select>
                  </label>

                  <label style={labelStyle}>
                    <span>Origin State *</span>
                    <select value={originState} onChange={(e) => setOriginState(e.target.value)} style={inputStyle}>
                      {SOUTH_SUDAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px' }}>
                  <label style={labelStyle}>
                    <span>County</span>
                    <input
                      value={originCounty}
                      onChange={(e) => setOriginCounty(e.target.value)}
                      placeholder="e.g. Torit"
                      style={inputStyle}
                    />
                  </label>

                  <label style={labelStyle}>
                    <span>Quantity *</span>
                    <input
                      required
                      value={quantity}
                      onChange={(e) => setQuantity(e.target.value)}
                      placeholder="e.g. 25"
                      style={inputStyle}
                    />
                  </label>

                  <label style={labelStyle}>
                    <span>Unit</span>
                    <select value={unit} onChange={(e) => setUnit(e.target.value)} style={inputStyle}>
                      <option value="metric tonnes">Metric tonnes</option>
                      <option value="bags (100kg)">Bags (100kg)</option>
                      <option value="kilograms">Kilograms</option>
                    </select>
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }}>
                  <label style={labelStyle}>
                    <span>Pricing Mode</span>
                    <select
                      value={priceMode}
                      onChange={(e) =>
                        setPriceMode(e.target.value as 'fixed' | 'negotiable' | 'on_request')
                      }
                      style={inputStyle}
                    >
                      <option value="negotiable">Negotiable</option>
                      <option value="fixed">Fixed Price</option>
                      <option value="on_request">Price on request</option>
                    </select>
                  </label>

                  <label style={labelStyle}>
                    <span>Indicative Price</span>
                    <input
                      disabled={priceMode === 'on_request'}
                      value={priceMode === 'on_request' ? 'Price on request' : priceDisplay}
                      onChange={(e) => setPriceDisplay(e.target.value)}
                      placeholder="e.g. $1,350 / tonne"
                      style={inputStyle}
                    />
                  </label>
                </div>

                <label style={labelStyle}>
                  <span>Quality &amp; Export Readiness</span>
                  <textarea
                    rows={3}
                    value={qualityDetails}
                    onChange={(e) => setQualityDetails(e.target.value)}
                    placeholder="Purity %, moisture level, packaging, harvest month..."
                    style={{ ...inputStyle, height: 'auto', padding: '10px', fontFamily: 'inherit' }}
                  />
                </label>

                <button type="submit" className="button" style={{ border: 0, cursor: 'pointer' }}>
                  Publish Listing
                </button>
              </form>

              {/* Seller's Active Listings */}
              <div style={{ display: 'grid', gap: '14px' }}>
                <strong style={{ fontSize: '14px', color: '#1c3929' }}>Your Published Harvests</strong>
                {myListings.map((item) => (
                  <div key={item.id} style={cardBoxStyle}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', gap: '12px' }}>
                      <div>
                        <span className="eyebrow">{item.category}</span>
                        <h3 style={{ fontFamily: "'Playfair Display', serif", margin: '4px 0', fontSize: '20px' }}>
                          {item.title}
                        </h3>
                        <p style={{ fontSize: '11px', color: '#657269', margin: 0, display: 'flex', alignItems: 'center', gap: '4px' }}>
                          <MapPin size={13} /> {item.origin_state}
                          {item.origin_county ? `, ${item.origin_county}` : ''}, South Sudan
                        </p>
                      </div>
                      <div style={{ textAlign: 'right' }}>
                        <strong style={{ display: 'block', fontSize: '12px', color: '#1d603d' }}>
                          {item.quantity}
                        </strong>
                        <small style={{ fontSize: '11px', color: '#77837a' }}>{item.price_display}</small>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === 'overview' && !isSeller && (
            <div style={{ display: 'grid', gap: '18px' }}>
              {buyerFeedback && (
                <p style={{ background: '#eef5ef', color: '#1d603d', padding: '12px 14px', fontSize: '12px', margin: 0 }}>
                  {buyerFeedback}
                </p>
              )}

              {selectedListing && (
                <form
                  onSubmit={handleBuyerActionSubmit}
                  style={{ ...cardBoxStyle, border: '2px solid #1d603d', display: 'grid', gap: '14px' }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <strong style={{ fontSize: '14px', color: '#1d603d' }}>
                      {actionMode === 'inquiry'
                        ? `Send Trade Inquiry: ${selectedListing.title}`
                        : `Submit Purchase Request: ${selectedListing.title}`}
                    </strong>
                    <button
                      type="button"
                      onClick={() => setSelectedListing(null)}
                      style={{ border: 0, background: 'none', cursor: 'pointer', color: '#657269', fontSize: '12px' }}
                    >
                      Cancel
                    </button>
                  </div>

                  {actionMode === 'inquiry' ? (
                    <label style={labelStyle}>
                      <span>Message to {selectedListing.seller_name} *</span>
                      <textarea
                        required
                        rows={3}
                        value={inquiryBody}
                        onChange={(e) => setInquiryBody(e.target.value)}
                        placeholder="Ask about sample availability, FOB/CIF export terms, target volume, and pricing..."
                        style={{ ...inputStyle, height: 'auto', padding: '10px', fontFamily: 'inherit' }}
                      />
                    </label>
                  ) : (
                    <>
                      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 120px', gap: '12px' }}>
                        <label style={labelStyle}>
                          <span>Requested Quantity *</span>
                          <input
                            required
                            value={reqQuantity}
                            onChange={(e) => setReqQuantity(e.target.value)}
                            placeholder="e.g. 15 metric tonnes"
                            style={inputStyle}
                          />
                        </label>

                        <label style={labelStyle}>
                          <span>Proposed Offer Amount</span>
                          <input
                            value={agreedAmount}
                            onChange={(e) => setAgreedAmount(e.target.value)}
                            placeholder="e.g. 19500"
                            style={inputStyle}
                          />
                        </label>

                        <label style={labelStyle}>
                          <span>Currency</span>
                          <select
                            value={currencyCode}
                            onChange={(e) => setCurrencyCode(e.target.value)}
                            style={inputStyle}
                          >
                            <option value="USD">USD</option>
                            <option value="EUR">EUR</option>
                            <option value="GBP">GBP</option>
                            <option value="KES">KES</option>
                          </select>
                        </label>
                      </div>

                      <label style={labelStyle}>
                        <span>Delivery Destination &amp; Specifications</span>
                        <input
                          value={orderNotes}
                          onChange={(e) => setOrderNotes(e.target.value)}
                          placeholder="e.g. Mombasa port / Juba pickup, packaging requirements..."
                          style={inputStyle}
                        />
                      </label>
                    </>
                  )}

                  <button type="submit" className="button" style={{ border: 0, cursor: 'pointer', width: 'fit-content' }}>
                    {actionMode === 'inquiry' ? 'Send Message' : 'Submit Purchase Request'}
                  </button>
                </form>
              )}

              <div style={{ display: 'grid', gap: '14px' }}>
                {myListings.map((item) => (
                  <div
                    key={item.id}
                    style={{
                      ...cardBoxStyle,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}
                  >
                    <div>
                      <span className="eyebrow">{item.category} • {item.origin_state}, South Sudan</span>
                      <h3 style={{ fontFamily: "'Playfair Display', serif", margin: '5px 0', fontSize: '21px' }}>
                        {item.title}
                      </h3>
                      <p style={{ fontSize: '12px', color: '#657269', margin: 0 }}>
                        Supplier: <strong>{item.seller_name}</strong> • Available: <strong>{item.quantity}</strong> • {item.price_display}
                      </p>
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <button
                        type="button"
                        className="outline-button"
                        style={{ background: '#fff', cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedListing(item)
                          setActionMode('inquiry')
                        }}
                      >
                        Message Supplier
                      </button>

                      <button
                        type="button"
                        className="button button-small"
                        style={{ border: 0, cursor: 'pointer' }}
                        onClick={() => {
                          setSelectedListing(item)
                          setActionMode('order')
                        }}
                      >
                        Request Purchase
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 2: MESSAGING & NEGOTIATIONS */}
          {activeTab === 'messages' && (
            <div style={{ display: 'grid', gap: '18px' }}>
              {myInquiries.length === 0 ? (
                <div style={cardBoxStyle}>
                  <p style={{ margin: 0, fontSize: '13px', color: '#657269' }}>
                    No trade messages yet.{' '}
                    {isSeller
                      ? 'When international buyers inquire about your listings, conversations will appear here.'
                      : 'Open "Source Produce" and click "Message Supplier" on any South Sudan listing to start negotiating.'}
                  </p>
                </div>
              ) : (
                myInquiries.map((thread) => (
                  <div key={thread.id} style={{ ...cardBoxStyle, display: 'grid', gap: '14px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #edf0eb', paddingBottom: '10px' }}>
                      <div>
                        <strong style={{ fontSize: '15px', color: '#1c3929' }}>{thread.listing_title}</strong>
                        <small style={{ display: 'block', fontSize: '11px', color: '#657269' }}>
                          Buyer: {thread.buyer_name} ({thread.buyer_country}) • Supplier: {thread.seller_name}
                        </small>
                      </div>
                      <span className="product-tag" style={{ position: 'static' }}>
                        {thread.status.toUpperCase()}
                      </span>
                    </div>

                    <div style={{ display: 'grid', gap: '10px' }}>
                      {thread.messages.map((msg) => (
                        <div
                          key={msg.id}
                          style={{
                            background: msg.sender_role === user.role ? '#eef5ef' : '#f7f9f6',
                            padding: '10px 14px',
                            borderRadius: '4px'
                          }}
                        >
                          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', marginBottom: '4px' }}>
                            <strong>
                              {msg.sender_name} ({msg.sender_role === 'seller' ? 'South Sudan Supplier' : 'Buyer'})
                            </strong>
                            <span style={{ color: '#879188' }}>
                              {new Date(msg.created_at).toLocaleString()}
                            </span>
                          </div>
                          <p style={{ margin: 0, fontSize: '12px', color: '#1d2c24' }}>{msg.body}</p>
                        </div>
                      ))}
                    </div>

                    <div style={{ display: 'flex', gap: '10px' }}>
                      <input
                        value={replyDrafts[thread.id] || ''}
                        onChange={(e) =>
                          setReplyDrafts((prev) => ({ ...prev, [thread.id]: e.target.value }))
                        }
                        placeholder="Write a reply regarding price, quality specs, or logistics..."
                        style={{ ...inputStyle, flex: 1 }}
                      />
                      <button
                        type="button"
                        onClick={() => handleSendReply(thread.id)}
                        className="button button-small"
                        style={{ border: 0, cursor: 'pointer' }}
                      >
                        <Send size={14} /> Reply
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* TAB 3: ORDER MANAGEMENT */}
          {activeTab === 'orders' && (
            <div style={{ display: 'grid', gap: '16px' }}>
              {myOrders.length === 0 ? (
                <div style={cardBoxStyle}>
                  <p style={{ margin: 0, fontSize: '13px', color: '#657269' }}>
                    No purchase requests or active orders yet.
                  </p>
                </div>
              ) : (
                myOrders.map((order) => (
                  <div
                    key={order.id}
                    style={{
                      ...cardBoxStyle,
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}
                  >
                    <div>
                      <span className="eyebrow">ORDER #{order.id.slice(0, 8).toUpperCase()}</span>
                      <h3 style={{ fontFamily: "'Playfair Display', serif", margin: '4px 0', fontSize: '20px' }}>
                        {order.listing_title}
                      </h3>
                      <p style={{ fontSize: '12px', color: '#657269', margin: '0 0 4px' }}>
                        Quantity: <strong>{order.requested_quantity}</strong> • Value:{' '}
                        <strong>
                          {order.agreed_amount} {order.currency_code}
                        </strong>
                      </p>
                      <p style={{ fontSize: '11px', color: '#77837a', margin: 0 }}>
                        Buyer: {order.buyer_name} • Supplier: {order.seller_name}
                        {order.notes ? ` • Notes: ${order.notes}` : ''}
                      </p>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '5px',
                          background: '#eef5ef',
                          color: '#1d603d',
                          padding: '6px 10px',
                          fontSize: '11px',
                          fontWeight: 700,
                          borderRadius: '3px'
                        }}
                      >
                        <CheckCircle2 size={14} /> {order.status.replace('_', ' ').toUpperCase()}
                      </span>

                      {isSeller && (
                        <select
                          aria-label="Update order status"
                          value={order.status}
                          onChange={(e) =>
                            updateOrderStatus(order.id, e.target.value as OrderItem['status'])
                          }
                          style={inputStyle}
                        >
                          <option value="submitted">Submitted</option>
                          <option value="awaiting_agreement">Awaiting Agreement</option>
                          <option value="confirmed">Confirmed</option>
                          <option value="in_transit">In Transit</option>
                          <option value="delivered">Delivered</option>
                          <option value="cancelled">Cancelled</option>
                        </select>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}
        </section>
      </main>
    </>
  )
}

const cardBoxStyle = {
  background: '#fff',
  border: '1px solid #e9ede7',
  padding: '20px'
}

const labelStyle = {
  display: 'grid',
  gap: '6px',
  fontSize: '11px',
  fontWeight: 600,
  color: '#45584a'
}

const inputStyle = {
  height: '38px',
  border: '1px solid #dce3d9',
  borderRadius: '3px',
  padding: '0 10px',
  fontSize: '12px',
  color: '#1d2c24',
  background: '#fff'
}