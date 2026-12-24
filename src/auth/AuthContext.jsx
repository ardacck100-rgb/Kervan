import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase.js'

const AuthContext = createContext(null)

export const useAuth = () => useContext(AuthContext)

export function AuthProvider({ children }) {
  // undefined: henüz bilinmiyor, null: yok
  const [session, setSession] = useState(undefined)
  const [profile, setProfile] = useState(undefined)
  const [profileError, setProfileError] = useState(null)
  const userId = session?.user.id

  useEffect(() => {
    // Abonelik açılınca mevcut oturum INITIAL_SESSION olayıyla gelir.
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => data.subscription.unsubscribe()
  }, [])

  const fetchProfile = useCallback(
    () => supabase.from('profiles').select('*').eq('id', userId).maybeSingle(),
    [userId],
  )

  useEffect(() => {
    setProfile(undefined)
    setProfileError(null)
    if (!userId) return
    let active = true
    fetchProfile().then(({ data, error }) => {
      if (!active) return
      if (error) setProfileError(error)
      else setProfile(data)
    })
    return () => {
      active = false
    }
  }, [userId, fetchProfile])

  const reloadProfile = useCallback(async () => {
    setProfileError(null)
    const { data, error } = await fetchProfile()
    if (error) setProfileError(error)
    else setProfile(data)
  }, [fetchProfile])

  return (
    <AuthContext value={{ session, profile, profileError, setProfile, reloadProfile }}>
      {children}
    </AuthContext>
  )
}
