import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { supabase } from '../services/supabaseClient'

const AuthContext = createContext(null)

// eslint-disable-next-line react-refresh/only-export-components
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used within an AuthProvider')
  return context
}

const isDemoMode = !import.meta.env.VITE_SUPABASE_URL || 
                   import.meta.env.VITE_SUPABASE_URL.includes('your-project') ||
                   import.meta.env.VITE_SUPABASE_URL === 'https://placeholder.supabase.co';

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isDemo, setIsDemo] = useState(isDemoMode)

  // Fetch profile details
  const fetchProfile = useCallback(async (userId, emailFallback) => {
    if (isDemo) {
      const stored = localStorage.getItem('mock_user_profile')
      if (stored) {
        setProfile(JSON.parse(stored))
      } else {
        const defaultProf = { id: userId, name: 'Guest User', email: 'guest@example.com', skills: [], career_goal: '' }
        localStorage.setItem('mock_user_profile', JSON.stringify(defaultProf))
        setProfile(defaultProf)
      }
      return
    }

    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single()

      if (error) {
        // If profile table doesn't exist yet, fallback to dummy profile
        if (error.code === 'PGRST116' || error.message?.includes('does not exist')) {
          console.warn('Profile table not configured or empty. Creating local placeholder.');
          setProfile({ id: userId, name: emailFallback?.split('@')[0] || 'User', email: emailFallback, skills: [], career_goal: '' })
        } else {
          throw error
        }
      } else {
        setProfile(data)
      }
    } catch (err) {
      console.error('Error fetching profile:', err)
    }
  }, [isDemo])

  // Monitor auth state changes
  useEffect(() => {
    if (isDemo) {
      const storedUser = localStorage.getItem('mock_user')
      if (storedUser) {
        const parsed = JSON.parse(storedUser)
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setUser(parsed)
        fetchProfile(parsed.id, parsed.email)
      }
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setLoading(false)
      return
    }

    // Set up real Supabase auth state listener
    const initSession = async () => {
      try {
        const { data: { session } } = await supabase.auth.getSession()
        if (session?.user) {
          setUser(session.user)
          await fetchProfile(session.user.id, session.user.email)
        } else {
          setUser(null)
          setProfile(null)
        }
      } catch (err) {
        console.error('Error getting Supabase session:', err)
      } finally {
        setLoading(false);
      }
    }

    initSession()

    const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
      setLoading(true)
      if (session?.user) {
        setUser(session.user)
        await fetchProfile(session.user.id, session.user.email)
      } else {
        setUser(null)
        setProfile(null)
      }
      setLoading(false)
    })

    return () => {
      subscription.unsubscribe()
    }
  }, [isDemo, fetchProfile])

  // Sign Up
  const signUp = async (email, password, name) => {
    setLoading(true)
    try {
      if (isDemo) {
        const mockUser = { id: Math.random().toString(36).substring(2, 9), email, user_metadata: { name } }
        localStorage.setItem('mock_user', JSON.stringify(mockUser))
        const mockProf = { id: mockUser.id, name, email, skills: [], career_goal: '' }
        localStorage.setItem('mock_user_profile', JSON.stringify(mockProf))
        setUser(mockUser)
        setProfile(mockProf)
        return { data: { user: mockUser }, error: null }
      }

      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: { name },
        },
      })
      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }

  // Sign In
  const signIn = async (email, password) => {
    setLoading(true)
    try {
      if (isDemo) {
        // Just mock-login
        const mockUser = { id: 'demo-user-123', email, user_metadata: { name: 'Guest User' } }
        localStorage.setItem('mock_user', JSON.stringify(mockUser))
        const mockProf = { id: mockUser.id, name: 'Guest User', email, skills: ['React', 'JavaScript', 'HTML/CSS'], career_goal: 'Full Stack Developer' }
        localStorage.setItem('mock_user_profile', JSON.stringify(mockProf))
        setUser(mockUser)
        setProfile(mockProf)
        return { data: { user: mockUser }, error: null }
      }

      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    } finally {
      setLoading(false)
    }
  }

  // Sign Out
  const signOut = async () => {
    setLoading(true)
    try {
      if (isDemo) {
        localStorage.removeItem('mock_user')
        localStorage.removeItem('mock_user_profile')
        setUser(null)
        setProfile(null)
        return { error: null }
      }
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { error: null }
    } catch (error) {
      return { error }
    } finally {
      setLoading(false)
    }
  }

  // Reset Password
  const resetPassword = async (email) => {
    if (isDemo) {
      return { data: {}, error: null }
    }
    return await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/login`,
    })
  }

  // Update Profile
  const updateProfile = async (updates) => {
    if (!user) return { data: null, error: new Error('Not logged in') }

    try {
      if (isDemo) {
        const newProf = { ...profile, ...updates }
        localStorage.setItem('mock_user_profile', JSON.stringify(newProf))
        setProfile(newProf)
        return { data: newProf, error: null }
      }

      const { data, error } = await supabase
        .from('profiles')
        .upsert({
          id: user.id,
          ...updates,
          updated_at: new Date().toISOString(),
        })
        .select()
        .single()

      if (error) throw error
      setProfile(data)
      return { data, error: null }
    } catch (error) {
      return { data: null, error }
    }
  }

  const toggleDemoMode = () => {
    setIsDemo(prev => !prev)
    localStorage.clear()
    setUser(null)
    setProfile(null)
  }

  const value = {
    user,
    profile,
    loading,
    isDemo,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updateProfile,
    refreshProfile: () => fetchProfile(user?.id, user?.email),
    toggleDemoMode
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
export default AuthContext
