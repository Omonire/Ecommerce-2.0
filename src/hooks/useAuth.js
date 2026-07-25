import { useState, useEffect, useCallback } from 'react'
import { auth, stores } from '../lib/api'

export function useAuth() {
  const [user, setUser] = useState(null)
  const [store, setStore] = useState(null)
  const [loading, setLoading] = useState(true)

  const loadUser = useCallback(async () => {
    if (!auth.isAuthenticated()) {
      setLoading(false)
      return
    }
    try {
      const data = await auth.me()
      setUser({ id: data.id })
      if (data.store) setStore(data.store)
    } catch {
      auth.logout()
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    loadUser()
  }, [loadUser])

  const signUp = async (email, password, name) => {
    try {
      const data = await auth.signup(email, password, name || email.split('@')[0])
      setUser({ id: data.user.id, email: data.user.email })
      return { data, error: null }
    } catch (error) {
      return { data: null, error: { message: error.message } }
    }
  }

  const signIn = async (email, password) => {
    try {
      const data = await auth.login(email, password)
      setUser({ id: data.user.id, email: data.user.email })
      if (data.store) setStore(data.store)
      return { data, error: null }
    } catch (error) {
      return { data: null, error: { message: error.message } }
    }
  }

  const signOut = async () => {
    auth.logout()
    setUser(null)
    setStore(null)
  }

  const refreshStore = async () => {
    if (!auth.isAuthenticated()) return
    try {
      const data = await stores.mine()
      setStore(data)
    } catch {
      setStore(null)
    }
  }

  return { user, store, loading, signUp, signIn, signOut, refreshStore }
}
