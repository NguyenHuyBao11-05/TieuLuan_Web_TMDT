import { createContext, useContext, useEffect, useState } from 'react'
import { getMe } from '../api/authApi'
import { TOKEN_KEY, getToken } from '../api/client'

const AuthContext = createContext(null)

function loadUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

function saveAuth(token, user) {
  try {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token)
      localStorage.setItem('user', JSON.stringify(user))
    } else {
      localStorage.removeItem(TOKEN_KEY)
      localStorage.removeItem('user')
    }
  } catch {
    return
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => (getToken() ? loadUser() : null))
  const [checking, setChecking] = useState(() => Boolean(getToken()))

  useEffect(() => {
    if (!getToken()) {
      return
    }
    getMe()
      .then((data) => {
        setUser(data)
        saveAuth(getToken(), data)
      })
      .catch((error) => {
        if (error.status === 401 || error.status === 404) {
          saveAuth(null)
          setUser(null)
        }
      })
      .finally(() => setChecking(false))
  }, [])

  const logout = () => {
    saveAuth(null)
    setUser(null)
  }

  useEffect(() => {
    window.addEventListener('token-expired', logout)
    return () => window.removeEventListener('token-expired', logout)
  }, [])

  const loginSuccess = (response) => {
    saveAuth(response.accessToken, response.user)
    setUser(response.user)
  }

  return (
    <AuthContext.Provider value={{ user, checking, loginSuccess, logout }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  return useContext(AuthContext)
}
