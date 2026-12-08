import { createContext, useContext } from 'react'
import type { AppUser } from '../lib/types.ts'

export type AppSession = {
  user: AppUser
}

export type AuthContextValue = {
  session: AppSession | null
  loading: boolean
  signOut: () => Promise<void>
}

export const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth precisa ficar dentro de AuthProvider.')
  return value
}
