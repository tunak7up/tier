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

function isAdmin(token) {
  const payload = decodeToken(token)
  if (!payload) return false
  if (payload.exp && payload.exp * 1000 <= Date.now()) return false

  const roles = [
    payload.role,
    payload.roles,
    payload['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'],
  ]
    .flat()
    .filter(Boolean)

  return roles.some((role) => String(role).toLowerCase() === 'admin')
}

function readSession() {
  try {
    const session = JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
    return session?.token && isAdmin(session.token) ? session : null
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readSession)

  async function login(userName, password) {
    const result = await apiRequest('/api/account/login', {
      method: 'POST',
      body: JSON.stringify({ userName, password }),
    })
    const token = result.token ?? result.Token
    if (!token || !isAdmin(token)) {
      throw new Error('Tài khoản này không có quyền quản trị.')
    }

    const nextSession = {
      token,
      userName: result.userName ?? result.UserName ?? userName,
      email: result.email ?? result.Email ?? '',
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(nextSession))
    setSession(nextSession)
    return nextSession
  }

  function logout() {
    localStorage.removeItem(SESSION_KEY)
    setSession(null)
  }

  const value = useMemo(
    () => ({ session, login, logout }),
    [session],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
