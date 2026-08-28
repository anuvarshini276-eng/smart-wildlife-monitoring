import { useMemo, useState } from 'react'
import { AuthContext } from './authContext'

const SESSION_KEY = 'wildlife-operator-session'

const storedSession = () => {
  try {
    return JSON.parse(window.localStorage.getItem(SESSION_KEY))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [operator, setOperator] = useState(storedSession)

  const login = ({ name, role }) => {
    const session = { name: name.trim(), role, signedInAt: new Date().toISOString() }
    window.localStorage.setItem(SESSION_KEY, JSON.stringify(session))
    setOperator(session)
  }

  const logout = () => {
    window.localStorage.removeItem(SESSION_KEY)
    setOperator(null)
  }

  const value = useMemo(() => ({ operator, login, logout }), [operator])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
