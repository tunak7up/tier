import { useMemo, useState } from 'react'
import { apiRequest } from './api'
import { AuthContext } from './auth-context'

const SESSION_KEY = 'tier-admin-session'

function decodeToken(token) {
  try {
    const payload = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')
    const paddedPayload = payload.padEnd(Math.ceil(payload.length / 4) * 4, '=')
    return JSON.parse(atob(paddedPayload))
  } catch {
    return null
  }
}

function tokenRoles(token) {
  const payload = decodeToken(token)
  if (!payload || (payload.exp && payload.exp * 1000 <= Date.now())) return []

  return [
    payload.role,
    payload.roles,
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
  ]
    .flat()
    .filter(Boolean)
    .map((role) => String(role).toLowerCase())
}

function isAuthenticated(token) {
  return tokenRoles(token).some((role) => role === 'admin' || role === 'user')
}

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    if (!session?.token || !isAuthenticated(session.token)) return null

    const payload = decodeToken(session.token)
    const roles = tokenRoles(session.token)
    return {
      ...session,
      userId: session.userId || payload?.sub || '',
      role: roles.includes('admin') ? 'Admin' : 'User',
    }
  } catch {
    return null
  }
}

function saveSession(token, userName, email) {
  if (!token || !isAuthenticated(token)) {
    throw new Error('Không thể xác thực tài khoản này.')
  }

  const claims = decodeToken(token)
  const roles = tokenRoles(token)
  const nextSession = {
    token,
    userName: userName || claims?.given_name || 'Admin',
    email: email || claims?.email || '',
    userId: claims?.sub || '',
    role: roles.includes('admin') ? 'Admin' : 'User',
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
  return nextSession
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  async function login(userName, password) {
    const result = await apiRequest('/api/account/login', {
      method: 'POST',
      body: JSON.stringify({ userName, password }),
    })
    const token = result.token ?? result.Token
    const nextSession = saveSession(
      token,
      result.userName ?? result.UserName ?? userName,
      result.email ?? result.Email ?? '',
    )
    setSession(nextSession)
    return nextSession
  }

  function loginWithGoogleToken(token) {
    const nextSession = saveSession(token)
    setSession(nextSession)
    return nextSession
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
  }

  const value = useMemo(
    () => ({ session, login, loginWithGoogleToken, logout }),
    [session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
