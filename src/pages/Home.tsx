import { useEffect, useMemo, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  CheckCircle2,
  Globe2,
  Handshake,
  Leaf,
  MapPin,
  Scale,
  Search,
  ShieldCheck,
  Sparkles,
  Sprout,
  Truck
} from 'lucide-react'

import Header from '../components/Header'
import ProductCard from '../components/ProductCard'
import { categories } from '../data/products'
import { useAuth } from '../context/AuthContext'
import { useTrade } from '../context/TradeContext'

const REGIONAL_HUBS = [
  {
    region: 'Greater Equatoria',
    states: 'Central, Eastern & Western Equatoria',
    crops: 'Arabica Coffee, Honey, Teak, Cassava, Mangoes',
    corridor: 'Nimule – Mombasa & Juba – Kampala Export Corridors',
    highlight: 'High rainfall & fertile green-belt agro-ecology'
  },
  {
    region: 'Greater Bahr el Ghazal',
    states: 'Western, Northern, Lakes & Warrap',
    crops: 'Groundnuts, White & Red Sorghum, Shea Butter, Sesame',
    corridor: 'Wau – Juba & Regional Cross-Border Hubs',
    highlight: 'Major oilseed & organic shea nut production zone'
  },
  {
    region: 'Greater Upper Nile',
    states: 'Upper Nile, Jonglei & Unity',
    crops: 'Gum Arabic (Acacia Senegal), White Sesame, Millet',
    corridor: 'White Nile River & Eastern Export Routes',
    highlight: 'Prime acacia belt for export-grade gum arabic'
  }
]

function Home() {
  const { user } = useAuth()
  const { listings } = useTrade()
  const { pathname, hash } = useLocation()
  const navigate = useNavigate()

  const [activeCategory, setActiveCategory] = useState('All products')
  const [search, setSearch] = useState('')
  const [selectedHub, setSelectedHub] = useState(0)

  useEffect(() => {
    const targetId =
      hash.slice(1) ||
      (pathname === '/marketplace' ? 'marketplace' : 'home')

    window.requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    })
  }, [pathname, hash])

  const openMarketplace = (searchTerm = '', category = 'All products') => {
    setSearch(searchTerm)
    setActiveCategory(category)
    window.requestAnimationFrame(() => {
      document.getElementById('marketplace')?.scrollIntoView({
        behavior: 'smooth',
        block: 'start'
      })
    })
  }

  const marketplaceProducts = useMemo(
    () =>
      listings.map((item) => ({
        id: item.id,
        name: item.title,
        category: item.category,
        origin: item.origin_county
          ? `${item.origin_county}, ${item.origin_state}`
          : item.origin_state,
        quantity: item.quantity,
        unit: item.unit,
        price: item.price_display,
        image: item.image,
        tag: item.tag
      })),
    [listings]
  )

  const visibleProducts = useMemo(
    () =>
      marketplaceProducts.filter((product) => {
        const categoryMatch =
          activeCategory === 'All products' || product.category === activeCategory

        const searchMatch = `${product.name} ${product.origin} ${product.category}`
          .toLowerCase()
          .includes(search.toLowerCase())

        return categoryMatch && searchMatch
      }),
    [marketplaceProducts, activeCategory, search]
  )

  return (
    <div className="ssam-page">
      <Header />

      <main>
        {/* HERO SECTION */}
        <section className="hero" id="home">
          <div className="hero-overlay" />
          <div className="hero-grid-pattern" />

          <div className="hero-inner">
            <div className="hero-content">
              <button
                type="button"
                className="hero-kicker hero-kicker-button"
                onClick={() => openMarketplace()}
                aria-label="Explore South Sudan products for global markets"
              >
                <Sparkles size={14} />
                <span>SOUTH SUDAN TO GLOBAL MARKETS</span>
              </button>

              <h1>
                Direct access to South Sudan’s
                <br />
                <em>finest agricultural</em> harvests.
              </h1>

              <p>
                A trusted B2B trade platform connecting South Sudanese farmers,
                cooperatives, and exporters directly with verified international
                buyers—transparently, without hidden middlemen.
              </p>

              <div className="hero-buttons">
                <a className="button button-gold" href="#marketplace">
                  Explore live marketplace <ArrowRight size={18} />
                </a>

                {user ? (
                  <Link className="glass-button" to="/dashboard">
                    Open {user.role === 'seller' ? 'Producer' : 'Buyer'} Dashboard{' '}
                    <ArrowUpRight size={17} />
                  </Link>
                ) : (
                  <Link className="glass-button" to="/register">
                    List your harvest <ArrowUpRight size={17} />
                  </Link>
                )}
              </div>

              <div className="hero-proof">
                <button
                  type="button"
                  onClick={() => document.getElementById('regions')?.scrollIntoView({ behavior: 'smooth' })}
                  aria-label="View origin-verified producers"
                >
                  <ShieldCheck size={17} /> Origin-verified producers
                </button>
                <button type="button" onClick={() => openMarketplace()} aria-label="View bulk and container-ready lots">
                  <Scale size={17} /> Bulk &amp; container-ready lots
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' })}
                  aria-label="Learn about cross-border negotiation"
                >
                  <Globe2 size={17} /> Direct cross-border negotiation
                </button>
              </div>
            </div>

            {/* EXECUTIVE TRADE SNAPSHOT CARD */}
            <aside className="hero-card" aria-label="Marketplace Snapshot">
              <button
                type="button"
                className="hero-card-header hero-card-header-button"
                onClick={() => openMarketplace()}
                aria-label="Open live origin exchange marketplace"
              >
                <span className="live-dot" />
                <span>LIVE ORIGIN EXCHANGE</span>
              </button>

              <h3>Key Export Commodities</h3>
              <p className="hero-card-sub">
                Direct farm-gate &amp; cooperative supply across 10 states
              </p>

              <ul className="commodity-list">
                <li>
                  <button type="button" onClick={() => openMarketplace('Sesame', 'Oilseeds')}>
                    <div>
                    <strong>White &amp; Red Sesame</strong>
                    <small>Bahr el Ghazal &amp; Upper Nile</small>
                    </div>
                    <span className="badge-pill">Export Grade</span>
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openMarketplace('Gum Arabic')}>
                    <div>
                    <strong>Gum Arabic (Hashab)</strong>
                    <small>Upper Nile Acacia Belt</small>
                    </div>
                    <span className="badge-pill">Bulk Lots</span>
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openMarketplace('Groundnuts', 'Legumes')}>
                    <div>
                    <strong>Organic Shea &amp; Groundnuts</strong>
                    <small>Warrap &amp; Lakes State</small>
                    </div>
                    <span className="badge-pill">Traceable</span>
                  </button>
                </li>
                <li>
                  <button type="button" onClick={() => openMarketplace('Honey Coffee')}>
                    <div>
                    <strong>Specialty Honey &amp; Coffee</strong>
                    <small>Greater Equatoria Highlands</small>
                    </div>
                    <span className="badge-pill">Direct Farm</span>
                  </button>
                </li>
              </ul>

              <div className="hero-card-footer">
                <button type="button" onClick={() => openMarketplace()} aria-label="View active listings">
                  <strong>{listings.filter((listing) => listing.status === 'active').length}</strong>
                  <small>Active Listings</small>
                </button>
                <button
                  type="button"
                  onClick={() => document.getElementById('regions')?.scrollIntoView({ behavior: 'smooth' })}
                  aria-label="View producer coverage"
                >
                  <strong>10 States</strong>
                  <small>Producer Coverage</small>
                </button>
                {user ? (
                  <Link to="/dashboard" aria-label="Manage listings">
                    <strong>0%</strong>
                    <small>Listing Fee</small>
                  </Link>
                ) : (
                  <Link to="/register" aria-label="Join SSAM to list products">
                    <strong>0%</strong>
                    <small>Listing Fee</small>
                  </Link>
                )}
              </div>
            </aside>
          </div>
        </section>

        {/* TRUST & VALUE STRIP */}
        <section className="trust-strip" aria-label="Platform Pillars">
          <button
            type="button"
            className="trust-item"
            onClick={() => document.getElementById('regions')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <span className="trust-num">01</span>
            <div>
              <strong>Verified Origin Profiles</strong>
              <small>Direct visibility into farms, cooperatives &amp; counties</small>
            </div>
          </button>

          <button
            type="button"
            className="trust-item"
            onClick={() => openMarketplace()}
          >
            <span className="trust-num">02</span>
            <div>
              <strong>Direct Price Discovery</strong>
              <small>Negotiate fixed or custom bulk quotes directly</small>
            </div>
          </button>

          <button
            type="button"
            className="trust-item"
            onClick={() => navigate(user ? '/dashboard' : '/register')}
          >
            <span className="trust-num">03</span>
            <div>
              <strong>Structured Trade Threads</strong>
              <small>Keep specs, moisture standards &amp; offers in one place</small>
            </div>
          </button>

          <button
            type="button"
            className="trust-item"
            onClick={() => document.getElementById('regions')?.scrollIntoView({ behavior: 'smooth' })}
          >
            <span className="trust-num">04</span>
            <div>
              <strong>Corridor-Ready Sourcing</strong>
              <small>Built around Nimule, Juba &amp; regional export routes</small>
            </div>
          </button>
        </section>

        {/* MARKETPLACE SECTION */}
        <section className="section marketplace-section" id="marketplace">
          <div className="section-heading">
            <div>
              <span className="eyebrow">THE MARKETPLACE</span>
              <h2>
                Explore agricultural
                <br />
                <em>opportunities</em>
              </h2>
            </div>

            <p>
              Browse verified harvests sourced directly from South Sudan. Open
              any listing to review origin specifications, send a trade inquiry,
              or submit a purchase request.
            </p>
          </div>

          <div className="market-tools">
            <div className="category-tabs" role="tablist">
              {categories.map((category) => (
                <button
                  key={category}
                  type="button"
                  className={activeCategory === category ? 'selected' : ''}
                  onClick={() => setActiveCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>

            <label className="search-box">
              <Search size={18} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search crop, state, or category..."
              />
            </label>
          </div>

          <div className="product-grid">
            {visibleProducts.length > 0 ? (
              visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <div className="empty-state">
                <Sprout size={28} />
                <p>No listings match your current filter.</p>
                <button
                  type="button"
                  className="outline-button"
                  onClick={() => {
                    setActiveCategory('All products')
                    setSearch('')
                  }}
                >
                  Reset filters
                </button>
              </div>
            )}
          </div>

          <div className="center-action">
            <Link className="outline-button" to={user ? '/dashboard' : '/register'}>
              {user
                ? 'Manage inquiries & orders in Dashboard'
                : 'Create a free buyer or seller account'}{' '}
              <ArrowRight size={17} />
            </Link>
          </div>
        </section>

        {/* REGIONAL ORIGIN EXPLORER */}
        <section className="section regions-section" id="regions">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SOURCING GEOGRAPHY</span>
              <h2>
                Three fertile belts,
                <br />
                <em>one unified gateway.</em>
              </h2>
            </div>
            <p>
              Explore South Sudan’s primary agricultural production zones and
              the export corridors connecting them to East Africa and global ports.
            </p>
          </div>

          <div className="regions-layout">
            <div className="region-tabs">
              {REGIONAL_HUBS.map((hub, idx) => (
                <button
                  key={hub.region}
                  type="button"
                  className={`region-tab ${selectedHub === idx ? 'active' : ''}`}
                  onClick={() => setSelectedHub(idx)}
                >
                  <MapPin size={18} />
                  <div>
                    <strong>{hub.region}</strong>
                    <small>{hub.states}</small>
                  </div>
                </button>
              ))}
            </div>

            <div className="region-detail-card">
              <span className="region-badge">
                <CheckCircle2 size={15} /> {REGIONAL_HUBS[selectedHub].highlight}
              </span>
              <h3>{REGIONAL_HUBS[selectedHub].region}</h3>
              <p className="region-states">{REGIONAL_HUBS[selectedHub].states}</p>

              <div className="region-specs">
                <div>
                  <small>PRIMARY EXPORT CROPS</small>
                  <strong>{REGIONAL_HUBS[selectedHub].crops}</strong>
                </div>
                <div>
                  <small>LOGISTICS &amp; TRADE CORRIDOR</small>
                  <strong>{REGIONAL_HUBS[selectedHub].corridor}</strong>
                </div>
              </div>

              <Link className="button" to="/register">
                Source from {REGIONAL_HUBS[selectedHub].region}{' '}
                <ArrowRight size={17} />
              </Link>
            </div>
          </div>
        </section>

        {/* FEATURES SECTION */}
        <section className="feature-band" id="how-it-works">
          <div className="feature-intro">
            <span className="eyebrow light">
              BUILT FOR CROSS-BORDER AGRICULTURAL TRADE
            </span>

            <h2>
              A clearer path from
              <br />
              <em>farm to global port.</em>
            </h2>

            <p>
              SSAM equips local producers with professional digital storefronts
              and gives international buyers structured tools to source with
              confidence.
            </p>
          </div>

          <div className="feature-list">
            <div className="feature-card">
              <span className="feature-icon">
                <Leaf size={22} />
              </span>
              <div>
                <strong>Showcase your harvest</strong>
                <small>
                  Publish verified quantities, harvest dates, quality grades, and
                  pricing models in minutes.
                </small>
              </div>
            </div>

            <div className="feature-card">
              <span className="feature-icon">
                <Handshake size={22} />
              </span>
              <div>
                <strong>Connect and negotiate</strong>
                <small>
                  Message producers directly, request lab or moisture specs, and
                  submit formal purchase requests.
                </small>
              </div>
            </div>

            <div className="feature-card">
              <span className="feature-icon">
                <Truck size={22} />
              </span>
              <div>
                <strong>Track order milestones</strong>
                <small>
                  Move cleanly from inquiry to confirmed agreement, transit, and
                  delivery confirmation.
                </small>
              </div>
            </div>
          </div>
        </section>

        {/* HOW IT WORKS SECTION */}
        <section className="section steps-section" id="about">
          <div className="section-heading">
            <div>
              <span className="eyebrow">HOW IT WORKS</span>
              <h2>
                Trade starts with
                <br />
                <em>a direct connection.</em>
              </h2>
            </div>

            <p>
              Whether you manage a cooperative in Yambio or source commodities in
              Nairobi, Dubai, or Mombasa, onboarding takes under two minutes.
            </p>
          </div>

          <div className="steps-grid">
            <div className="step-card">
              <div className="step-top">
                <span className="step-num">01</span>
                <BadgeCheck size={24} />
              </div>
              <h3>Create your trade profile</h3>
              <p>
                Register as a South Sudan producer/exporter or an international
                commodity buyer.
              </p>
            </div>

            <div className="step-card">
              <div className="step-top">
                <span className="step-num">02</span>
                <Search size={24} />
              </div>
              <h3>Publish or discover lots</h3>
              <p>
                Filter live harvests by crop category, state of origin,
                available tonnage, and pricing terms.
              </p>
            </div>

            <div className="step-card">
              <div className="step-top">
                <span className="step-num">03</span>
                <Handshake size={24} />
              </div>
              <h3>Negotiate &amp; close orders</h3>
              <p>
                Start a direct inquiry thread, agree on volume and Incoterms,
                and track order fulfillment.
              </p>
            </div>
          </div>
        </section>

        {/* JOIN CTA SECTION */}
        <section className="join-cta" id="join">
          <div className="join-copy">
            <span className="eyebrow light">GROWING TOGETHER</span>
            <h2>
              Bring South Sudan’s
              <br />
              <em>harvest to the world.</em>
            </h2>
            <p>
              Join farmers, cooperatives, and international buyers building
              transparent agricultural supply chains.
            </p>
          </div>

          <div className="cta-actions">
            <Link className="button button-gold" to="/register">
              Join as a Producer or Buyer <ArrowRight size={18} />
            </Link>
            <Link className="glass-button" to="/login">
              Sign in to existing account
            </Link>
          </div>
        </section>
      </main>

      {/* FOOTER */}
      <footer className="ssam-footer">
        <div className="footer-top">
          <Link className="brand footer-brand" to="/">
            <span className="brand-mark">
              <Sprout size={23} />
            </span>
            <span>
              <strong>SSAM</strong>
              <small>South Sudan Agricultural Marketplace</small>
            </span>
          </Link>

          <div className="footer-links">
            <a href="#marketplace">Marketplace</a>
            <a href="#regions">Sourcing Regions</a>
            <a href="#how-it-works">How It Works</a>
            <Link to="/register">Register</Link>
            <Link to="/login">Sign In</Link>
          </div>
        </div>

        <div className="footer-bottom">
          <p>
            Connecting South Sudanese agricultural potential with global
            opportunity.
          </p>
          <small>
            © 2026 SSAM — South Sudan Agricultural Marketplace. Export
            documentation and phytosanitary compliance remain subject to trade
            partner verification.
          </small>
        </div>
      </footer>
    </div>
  )
}

export default Home