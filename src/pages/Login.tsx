import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Header from '../components/Header'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault()
    setError('')

    const result = login(email, password)
    if (!result.ok) {
      setError(result.error ?? 'Unable to sign in.')
      return
    }

    navigate('/dashboard')
  }

  return (
    <>
      <Header />

      <main>
        <section className="section" style={{ maxWidth: '460px', paddingTop: '65px' }}>
          <span className="eyebrow">WELCOME BACK</span>
          <h2 style={{ fontSize: '40px', marginBottom: '10px' }}>
            Sign in to <em>SSAM</em>
          </h2>
          <p style={{ fontSize: '13px', color: '#657269', marginBottom: '24px' }}>
            Access your South Sudan seller listings, buyer inquiries, and active orders.
          </p>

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

            <label style={{ display: 'grid', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#45584a' }}>
              <span>Email address</span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                style={{
                  height: '40px',
                  border: '1px solid #dce3d9',
                  borderRadius: '3px',
                  padding: '0 11px',
                  fontSize: '12px'
                }}
              />
            </label>

            <label style={{ display: 'grid', gap: '6px', fontSize: '11px', fontWeight: 600, color: '#45584a' }}>
              <span>Password</span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                style={{
                  height: '40px',
                  border: '1px solid #dce3d9',
                  borderRadius: '3px',
                  padding: '0 11px',
                  fontSize: '12px'
                }}
              />
            </label>

            <button
              type="submit"
              className="button"
              style={{ border: 0, cursor: 'pointer', marginTop: '4px' }}
            >
              Sign in <ArrowRight size={17} />
            </button>

            <p style={{ fontSize: '12px', color: '#657269', margin: 0, textAlign: 'center' }}>
              New to SSAM?{' '}
              <Link to="/register" style={{ color: '#1d603d', fontWeight: 700 }}>
                Create a farmer or buyer account
              </Link>
            </p>
          </form>
        </section>
      </main>
    </>
  )
}