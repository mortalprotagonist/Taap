import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
} from 'firebase/auth'
import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { auth } from '../lib/firebase'

export interface AppUser {
  uid: string
  name: string
  email: string
}

interface AuthValue {
  user: AppUser | null
  loading: boolean
  signInGoogle(): Promise<void>
  signInEmail(email: string, password: string): Promise<void>
  signUpEmail(name: string, email: string, password: string): Promise<void>
  resetPassword(email: string): Promise<void>
  rename(name: string): Promise<void>
  logOut(): Promise<void>
}

const Ctx = createContext<AuthValue | null>(null)
const DEMO_NAME = 'taap-demo-name'

function demoUser(): AppUser {
  let name = 'Robin'
  try {
    name = localStorage.getItem(DEMO_NAME) || name
  } catch {
    // storage blocked
  }
  return { uid: 'demo', name, email: '' }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(auth ? null : demoUser)
  const [loading, setLoading] = useState(Boolean(auth))

  useEffect(() => {
    if (!auth) return
    return onAuthStateChanged(auth, (u) => {
      setUser(
        u && { uid: u.uid, name: u.displayName || u.email?.split('@')[0] || 'there', email: u.email ?? '' },
      )
      setLoading(false)
    })
  }, [])

  const value: AuthValue = {
    user,
    loading,
    async signInGoogle() {
      await signInWithPopup(auth!, new GoogleAuthProvider())
    },
    async signInEmail(email, password) {
      await signInWithEmailAndPassword(auth!, email, password)
    },
    async signUpEmail(name, email, password) {
      const { user: u } = await createUserWithEmailAndPassword(auth!, email, password)
      await updateProfile(u, { displayName: name })
      setUser({ uid: u.uid, name, email })
    },
    async resetPassword(email) {
      await sendPasswordResetEmail(auth!, email)
    },
    async rename(name) {
      if (auth?.currentUser) await updateProfile(auth.currentUser, { displayName: name })
      else localStorage.setItem(DEMO_NAME, name)
      setUser((u) => u && { ...u, name })
    },
    async logOut() {
      if (auth) await signOut(auth)
    },
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const useAuth = () => useContext(Ctx)!
