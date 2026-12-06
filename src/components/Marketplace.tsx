import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Search, RotateCcw } from 'lucide-react'
import Header from '../components/Header'
import ProductCard from '../components/ProductCard'
import { categories, products } from '../data/products'

function Marketplace() {
  const [activeCategory, setActiveCategory] = useState('All products')
  const [selectedOrigin, setSelectedOrigin] = useState('All origins')
  const [search, setSearch] = useState('')

  const origins = useMemo(() => {
    const uniqueOrigins = Array.from(new Set(products.map((item) => item.origin)))
    return ['All origins', ...uniqueOrigins]
  }, [])

  const visibleProducts = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()

    return products.filter((product) => {
      const categoryMatch =
        activeCategory === 'All products' || product.category === activeCategory

      const originMatch =
        selectedOrigin === 'All origins' || product.origin === selectedOrigin

      const searchMatch =
        !normalizedSearch ||
        `${product.name} ${product.origin} ${product.category} ${product.tag}`
          .toLowerCase()
          .includes(normalizedSearch)

      return categoryMatch && originMatch && searchMatch
    })
  }, [activeCategory, selectedOrigin, search])

  const hasActiveFilters =
    activeCategory !== 'All products' ||
    selectedOrigin !== 'All origins' ||
    search.trim() !== ''

  const handleResetFilters = () => {
    setActiveCategory('All products')
    setSelectedOrigin('All origins')
    setSearch('')
  }

  return (
    <>
      <Header />

      <main>
        <section className="section marketplace-section" id="marketplace-catalog">
          <div className="section-heading">
            <div>
              <span className="eyebrow">SOUTH SUDAN MARKETPLACE CATALOG</span>
              <h2>
                Browse agricultural
                <br />
                <em>listings</em>
              </h2>
            </div>

            <p>
              Filter available crops and produce across South Sudan states and
              connect with producers for export and bulk supply inquiries.
            </p>
          </div>

          <div className="market-tools">
            <div className="category-tabs" role="group" aria-label="Filter by category">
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

            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center' }}>
              <select
                aria-label="Filter by South Sudan state or origin"
                value={selectedOrigin}
                onChange={(event) => setSelectedOrigin(event.target.value)}
                style={{
                  height: '37px',
                  border: '1px solid #e0e6df',
                  background: '#fff',
                  color: '#45584a',
                  padding: '0 10px',
                  fontSize: '10px',
                  borderRadius: '3px'
                }}
              >
                {origins.map((origin) => (
                  <option key={origin} value={origin}>
                    {origin}
                  </option>
                ))}
              </select>

              <label className="search-box">
                <Search size={18} />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search crop, state, or tag"
                />
              </label>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="category-tabs"
                  style={{
                    border: '1px solid #e0e6df',
                    background: '#fff',
                    color: '#1d603d',
                    height: '37px',
                    padding: '0 12px',
                    fontSize: '10px',
                    fontWeight: 600,
                    borderRadius: '3px',
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <RotateCcw size={13} /> Reset
                </button>
              )}
            </div>
          </div>

          <p
            style={{
              fontSize: '11px',
              color: '#657269',
              margin: '0 0 18px'
            }}
          >
            Showing <strong>{visibleProducts.length}</strong> of{' '}
            <strong>{products.length}</strong> listings
          </p>

          <div className="product-grid">
            {visibleProducts.length > 0 ? (
              visibleProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))
            ) : (
              <p className="empty-state">
                No listings match your current category, origin, or search filter.
              </p>
            )}
          </div>

          <div className="center-action">
            <Link className="outline-button" to="/">
              <ArrowLeft size={17} /> Back to homepage
            </Link>
          </div>
        </section>
      </main>

      <footer>
        <Link className="brand footer-brand" to="/">
          <span className="brand-mark">SS</span>
          <span>
            <strong>SSAM</strong>
            <small>South Sudan Agricultural Marketplace</small>
          </span>
        </Link>

        <p>
          Connecting South Sudanese agricultural potential with global opportunity.
        </p>

        <small>
          © 2026 SSAM concept project. Trade, export and delivery arrangements
          require independent verification.
        </small>
      </footer>
    </>
  )
}

export default Marketplace