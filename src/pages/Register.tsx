import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Sprout, Globe2, ArrowRight } from 'lucide-react'
import Header from '../components/Header'
import { useAuth, type UserRole } from '../context/AuthContext'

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
  'Upper Nile',
  'Abyei Administrative Area',
  'Greater Pibor Administrative Area',
  'Ruweng Administrative Area'
]

export default function Register() {
  const navigate = useNavigate()
  const { register } = useAuth()

  const [role, setRole] = useState<UserRole>('seller')
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  // Seller profile fields (matches seller_profiles table)
  const [businessName, setBusinessName] = useState('')
  const [sellerType, setSellerType] = useState<
    'farmer' | 'cooperative' | 'supplier' | 'company'
  >('farmer')
  const [stateName, setStateName] = useState('Central Equatoria')
  const [countyName, setCountyName] = useState('')
  const [locality, setLocality] = useState('')
  const [description, setDescription] = useState('')

  // International buyer profile fields (matches buyer_profiles table)
  const [organizationName, setOrganizationName] = useState('')
  const [buyerCountry, setBuyerCountry] = useState('')
  const [buyerType, setBuyerType] = useState('importer')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Password must be at least 6 characters.')
      return
    }

    const result = register({
      id: crypto.randomUUID(),
      email: email.trim(),
      password,
      role,
      full_name: fullName.trim(),
      phone: phone.trim(),
      country_code: role === 'seller' ? 'SS' : 'INT',
      ...(role === 'seller'
        ? {
            seller_profile: {
              business_name: businessName.trim(),
              seller_type: sellerType,
              state_name: stateName,
              county_name: countyName.trim(),
              locality: locality.trim(),
              description: description.trim()
            }
          }
        : {
            buyer_profile: {
              organization_name: organizationName.trim(),
              buyer_country: buyerCountry.trim(),
              buyer_type: buyerType
            }
          })
    })

    if (!result.ok) {
      setError(result.error ?? 'Registration failed.')
      return
    }

    navigate('/dashboard')
  }

  return (
    <>
      <Header />

      <main>
        <section className="section" style={{ maxWidth: '680px', paddingTop: '55px' }}>
          <span className="eyebrow">JOIN SSAM</span>
          <h2 style={{ fontSize: '40px', marginBottom: '10px' }}>
            Create your <em>trade account</em>
          </h2>
          <p style={{ fontSize: '13px', color: '#657269', marginBottom: '26px' }}>
            Select whether you are a farmer/supplier in South Sudan or an
            international buyer sourcing agricultural products.
          </p>

          {/* Role Toggle */}
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: '12px',
              marginBottom: '26px'
            }}
          >
            <button
              type="button"
              onClick={() => setRole('seller')}
              style={{
                padding: '16px',
                border: role === 'seller' ? '2px solid #1d603d' : '1px solid #dce3d9',
                background: role === 'seller' ? '#eef5ef' : '#fff',
                borderRadius: '4px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1d603d', fontWeight: 700, fontSize: '13px' }}>
                <Sprout size={18} /> Farmer / Supplier
              </div>
              <small style={{ display: 'block', color: '#657269', fontSize: '11px', marginTop: '5px' }}>
                Based in South Sudan • List crops &amp; bulk harvests
              </small>
            </button>

            <button
              type="button"
              onClick={() => setRole('buyer')}
              style={{
                padding: '16px',
                border: role === 'buyer' ? '2px solid #1d603d' : '1px solid #dce3d9',
                background: role === 'buyer' ? '#eef5ef' : '#fff',
                borderRadius: '4px',
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#1d603d', fontWeight: 700, fontSize: '13px' }}>
                <Globe2 size={18} /> International Buyer
              </div>
              <small style={{ display: 'block', color: '#657269', fontSize: '11px', marginTop: '5px' }}>
                Outside South Sudan • Source &amp; send purchase requests
              </small>
            </button>
          </div>

          <form
            onSubmit={handleSubmit}
            style={{
              background: '#fff',
              border: '1px solid #e9ede7',
              padding: '28px',
              display: 'grid',
              gap: '16px'
            }}
          >
            {error && (
              <p
                style={{
                  background: '#fdf2f2',
                  color: '#9b1c1c',
                  border: '1px solid #f8b4b4',
                  padding: '10px 12px',
                  fontSize: '12px',
                  margin: 0
                }}
              >
                {error}
              </p>
            )}

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <label style={labelStyle}>
                <span>Full name *</span>
                <input
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="e.g. Deng Garang"
                  style={inputStyle}
                />
              </label>

              <label style={labelStyle}>
                <span>Phone number *</span>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder={role === 'seller' ? '+211 9XX XXX XXX' : '+44 / +971 / +254 ...'}
                  style={inputStyle}
                />
              </label>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <label style={labelStyle}>
                <span>Email address *</span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  style={inputStyle}
                />
              </label>

              <label style={labelStyle}>
                <span>Password *</span>
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimum 6 characters"
                  style={inputStyle}
                />
              </label>
            </div>

            {role === 'seller' ? (
              <>
                <hr style={{ border: 0, borderTop: '1px solid #edf0eb', margin: '4px 0' }} />
                <strong style={{ fontSize: '12px', color: '#1d603d' }}>
                  South Sudan Producer Details
                </strong>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <label style={labelStyle}>
                    <span>Producer category *</span>
                    <select
                      value={sellerType}
                      onChange={(e) =>
                        setSellerType(
                          e.target.value as 'farmer' | 'cooperative' | 'supplier' | 'company'
                        )
                      }
                      style={inputStyle}
                    >
                      <option value="farmer">Individual Farmer</option>
                      <option value="cooperative">Farmers Cooperative</option>
                      <option value="supplier">Agricultural Supplier / Aggregator</option>
                      <option value="company">Agribusiness Company</option>
                    </select>
                  </label>

                  <label style={labelStyle}>
                    <span>Farm or business name</span>
                    <input
                      value={businessName}
                      onChange={(e) => setBusinessName(e.target.value)}
                      placeholder="e.g. Equatoria Green Cooperative"
                      style={inputStyle}
                    />
                  </label>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                  <label style={labelStyle}>
                    <span>State / Area *</span>
                    <select
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      style={inputStyle}
                    >
                      {SOUTH_SUDAN_STATES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label style={labelStyle}>
                    <span>County</span>
                    <input
                      value={countyName}
                      onChange={(e) => setCountyName(e.target.value)}
                      placeholder="e.g. Yei / Torit / Bor"
                      style={inputStyle}
                    />
                  </label>

                  <label style={labelStyle}>
                    <span>Payam / Locality</span>
                    <input
                      value={locality}
                      onChange={(e) => setLocality(e.target.value)}
                      placeholder="Town or village"
                      style={inputStyle}
                    />
                  </label>
                </div>

                <label style={labelStyle}>
                  <span>Crops &amp; capacity overview</span>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your main crops, harvest seasons, and typical supply volume..."
                    style={{ ...inputStyle, height: 'auto', padding: '10px', fontFamily: 'inherit' }}
                  />
                </label>
              </>
            ) : (
              <>
                <hr style={{ border: 0, borderTop: '1px solid #edf0eb', margin: '4px 0' }} />
                <strong style={{ fontSize: '12px', color: '#1d603d' }}>
                  International Buyer Details
                </strong>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <label style={labelStyle}>
                    <span>Company / Organization *</span>
                    <input
                      required
                      value={organizationName}
                      onChange={(e) => setOrganizationName(e.target.value)}
                      placeholder="e.g. Nile Valley Foods Ltd"
                      style={inputStyle}
                    />
                  </label>

                  <label style={labelStyle}>
                    <span>Country *</span>
                    <input
                      required
                      value={buyerCountry}
                      onChange={(e) => setBuyerCountry(e.target.value)}
                      placeholder="e.g. Kenya, UAE, Germany, Uganda"
                      style={inputStyle}
                    />
                  </label>
                </div>

                <label style={labelStyle}>
                  <span>Buyer type *</span>
                  <select
                    value={buyerType}
                    onChange={(e) => setBuyerType(e.target.value)}
                    style={inputStyle}
                  >
                    <option value="importer">Commodity Importer</option>
                    <option value="processor">Food Processor / Manufacturer</option>
                    <option value="wholesaler">Regional Wholesaler / Distributor</option>
                    <option value="retailer">Retail Chain / Institutional Buyer</option>
                  </select>
                </label>
              </>
            )}

            <button
              type="submit"
              className="button"
              style={{ border: 0, cursor: 'pointer', marginTop: '6px' }}
            >
              Create {role === 'seller' ? 'Farmer / Supplier' : 'Buyer'} Account{' '}
              <ArrowRight size={17} />
            </button>

            <p style={{ fontSize: '12px', color: '#657269', margin: 0, textAlign: 'center' }}>
              Already have an account?{' '}
              <Link to="/login" style={{ color: '#1d603d', fontWeight: 700 }}>
                Log in here
              </Link>
            </p>
          </form>
        </section>
      </main>
    </>
  )
}

const labelStyle = {
  display: 'grid',
  gap: '6px',
  fontSize: '11px',
  fontWeight: 600,
  color: '#45584a'
}

const inputStyle = {
  height: '40px',
  border: '1px solid #dce3d9',
  borderRadius: '3px',
  padding: '0 11px',
  fontSize: '12px',
  color: '#1d2c24',
  background: '#fff'
}