import { createContext, useContext, useState, type ReactNode } from 'react'

export type UserRole = 'seller' | 'buyer'

export type SellerProfile = {
  business_name: string
  seller_type: 'farmer' | 'cooperative' | 'supplier' | 'company'
  state_name: string
  county_name: string
  locality: string
  description: string
}

export type BuyerProfile = {
  organization_name: string
  buyer_country: string
  buyer_type: string
}

export type AuthUser = {
  id: string
  email: string
  role: UserRole
  full_name: string
  phone: string
  country_code: string
  seller_profile?: SellerProfile
  buyer_profile?: BuyerProfile
}

type StoredAccount = AuthUser & { password: string }

type AuthContextValue = {
  user: AuthUser | null
  register: (account: StoredAccount) => { ok: boolean; error?: string }
  login: (email: string, password: string) => { ok: boolean; error?: string }
  logout: () => void
}

const ACCOUNTS_KEY = 'ssam_accounts_v1'
const SESSION_KEY = 'ssam_session_v1'

const AuthContext = createContext<AuthContextValue | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem(SESSION_KEY)
      return saved ? (JSON.parse(saved) as AuthUser) : null
    } catch {
      return null
    }
  })

  const register = (account: StoredAccount) => {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    const accounts: StoredAccount[] = raw ? JSON.parse(raw) : []

    if (accounts.some((a) => a.email.toLowerCase() === account.email.toLowerCase())) {
      return { ok: false, error: 'An account with this email already exists.' }
    }

    const updated = [...accounts, account]
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(updated))

    const { password: _password, ...sessionUser } = account
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
    setUser(sessionUser)
    return { ok: true }
  }

  const login = (email: string, password: string) => {
    const raw = localStorage.getItem(ACCOUNTS_KEY)
    const accounts: StoredAccount[] = raw ? JSON.parse(raw) : []

    const match = accounts.find(
      (a) =>
        a.email.toLowerCase() === email.trim().toLowerCase() &&
        a.password === password
    )

    if (!match) {
      return { ok: false, error: 'Invalid email or password.' }
    }

    const { password: _password, ...sessionUser } = match
    localStorage.setItem(SESSION_KEY, JSON.stringify(sessionUser))
    setUser(sessionUser)
    return { ok: true }
  }

  const logout = () => {
    localStorage.removeItem(SESSION_KEY)
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, register, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside an AuthProvider')
  }
  return ctx
}