import React, { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import type { User } from '@supabase/supabase-js'
import { useNavigate } from 'react-router-dom'

export type StaffRecord = {
  id: string
  user_id: string
  property_id?: string | null
  name: string
  email?: string | null
  phone?: string | null
  role: string
  is_active: boolean
  avatar_url?: string | null
}

export type Property = {
  id: string
  name: string
  slug: string
  address?: string
  phone?: string
  email?: string
  logo_url?: string
}

type AuthContextType = {
  user: User | null
  staff: StaffRecord | null
  property: Property | null
  isAuthenticated: boolean
  isLoading: boolean
  login: (email: string, password: string) => Promise<void>
  loginWithGoogle: () => Promise<void>
  loginWithPhone: (phone: string) => Promise<void>
  logout: () => Promise<void>
  hasAccess: (requiredRoles: string[]) => boolean
  canAccessProperty: (propertyId?: string | null) => boolean
  setProperty: (p: Property | null) => void
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate()
  const [user, setUser] = useState<User | null>(null)
  const [staff, setStaff] = useState<StaffRecord | null>(null)
  const [property, setProperty] = useState<Property | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    const session = supabase.auth.getSession().then(({ data }) => {
      setUser(data.session?.user ?? null)
      setIsLoading(false)
    })

    const { data: listener } = supabase.auth.onAuthStateChange(async (_event, session) => {
      setUser(session?.user ?? null)
      if (session?.user) {
        await fetchStaff(session.user.id)
      } else {
        setStaff(null)
        setProperty(null)
      }
    })

    return () => {
      // @ts-ignore
      listener?.subscription?.unsubscribe?.()
    }
  }, [])

  async function fetchStaff(userId: string) {
    const { data, error } = await supabase
      .from('staff')
      .select('*, properties(*)')
      .eq('user_id', userId)
      .single()

    if (error) {
      setStaff(null)
      return
    }
    const staffRecord = data as any
    setStaff({
      id: staffRecord.id,
      user_id: staffRecord.user_id,
      property_id: staffRecord.property_id,
      name: staffRecord.name,
      email: staffRecord.email,
      phone: staffRecord.phone,
      role: staffRecord.role,
      is_active: staffRecord.is_active,
      avatar_url: staffRecord.avatar_url
    })

    if (staffRecord.properties) {
      setProperty(staffRecord.properties as Property)
    }
  }

  const login = async (email: string, password: string) => {
    setIsLoading(true)
    const { data, error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) {
      setIsLoading(false)
      throw error
    }
    const userObj = data.user
    setUser(userObj ?? null)
    if (userObj) {
      await fetchStaff(userObj.id)
      // redirect based on role after staff fetched
      if (staff) {
        routeByRole(staff.role)
      }
    }
    setIsLoading(false)
  }

  const loginWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: 'google' })
  }

  const loginWithPhone = async (phone: string) => {
    await supabase.auth.signInWithOtp({ phone })
  }

  const logout = async () => {
    await supabase.auth.signOut()
    setUser(null)
    setStaff(null)
    setProperty(null)
    navigate('/login')
  }

  function routeByRole(role: string) {
    switch (role) {
      case 'super_admin':
      case 'admin':
        navigate('/admin/dashboard')
        break
      case 'receptionist':
      case 'property_manager':
        navigate('/reception/dashboard')
        break
      case 'restaurant_manager':
        navigate('/restaurant/dashboard')
        break
      case 'revenue_manager':
        navigate('/revenue/dashboard')
        break
      default:
        navigate('/login')
    }
  }

  const hasAccess = (requiredRoles: string[]) => {
    if (!staff) return false
    return requiredRoles.includes(staff.role)
  }

  const canAccessProperty = (propertyId?: string | null) => {
    if (!staff) return false
    if (staff.role === 'super_admin' || staff.role === 'admin') return true
    return staff.property_id === propertyId
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        staff,
        property,
        isAuthenticated: !!user && !!staff,
        isLoading,
        login,
        loginWithGoogle,
        loginWithPhone,
        logout,
        hasAccess,
        canAccessProperty,
        setProperty
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
