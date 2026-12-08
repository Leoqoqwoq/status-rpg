import { onAuthStateChanged, signOut } from 'firebase/auth'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AuthContext, type AppSession, type AuthContextValue } from './auth.ts'
import { auth } from '../lib/firebase.ts'

function toSession(user: { uid: string; email: string | null; displayName: string | null }): AppSession {
  return {
    user: {
      id: user.uid,
      email: user.email,
      displayName: user.displayName,
    },
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AppSession | null>(null)
  const [loading, setLoading] = useState(auth !== null)

  useEffect(() => {
    const current = auth
    if (!current) return
    return onAuthStateChanged(current, (user) => {
      setSession(user ? toSession(user) : null)
      setLoading(false)
    })
  }, [])

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      loading,
      signOut: async () => {
        if (auth) await signOut(auth)
      },
    }),
    [session, loading],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
