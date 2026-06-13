import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Sparkles, Mail, Lock, Eye, EyeOff, Zap } from 'lucide-react'

export const Login = () => {
  const { signIn } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPassword, setShowPassword] = useState(false)

  // Redirect target
  const from = location.state?.from?.pathname || '/dashboard'

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email || !password) {
      showToast('Please fill in all fields', 'warning')
      return
    }

    setLoading(true)
    const { error } = await signIn(email, password)
    setLoading(false)

    if (error) {
      showToast(error.message || 'Login failed. Please check credentials.', 'error')
    } else {
      showToast('Logged in successfully!', 'success')
      navigate(from, { replace: true })
    }
  }

  const handleDemoLogin = async () => {
    setLoading(true)
    const { error } = await signIn('guest@example.com', 'password123')
    setLoading(false)
    if (!error) {
      showToast('Logged in as Guest (Demo Mode)!', 'success')
      navigate('/dashboard', { replace: true })
    }
  }

  return (
    <div className="min-h-screen bg-[#030712] flex flex-col justify-center items-center px-4 relative overflow-hidden">
      
      {/* Decorative Glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[450px] h-[450px] bg-indigo-600/10 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-md w-full space-y-6 relative z-10">
        
        {/* Brand Header */}
        <div className="text-center space-y-2">
          <Link to="/" className="inline-flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg">
              <Sparkles className="w-5.5 h-5.5 text-white" />
            </div>
            <span className="font-extrabold text-xl bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent">
              Career AI
            </span>
          </Link>
          <h2 className="text-2xl font-bold tracking-tight text-white pt-2">Sign in to your account</h2>
          <p className="text-sm text-gray-400">Welcome back! Upskill and prepare for placements</p>
        </div>

        {/* Login Card */}
        <div className="bg-[#0a0f1d]/75 border border-gray-800/80 rounded-2xl p-6 shadow-2xl backdrop-blur-xl space-y-5">
          
          <form onSubmit={handleSubmit} className="space-y-4">
            
            {/* Email Field */}
            <div className="space-y-1">
              <label className="text-xs font-semibold text-gray-300">Email Address</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-gray-500 outline-none transition-all duration-150"
                  required
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="space-y-1">
              <div className="flex justify-between items-center">
                <label className="text-xs font-semibold text-gray-300">Password</label>
                <Link to="/forgot-password" className="text-[10px] text-indigo-400 hover:text-indigo-300 transition-colors">
                  Forgot Password?
                </Link>
              </div>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-gray-500">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500/80 focus:ring-1 focus:ring-indigo-500/20 rounded-xl py-2.5 pl-10 pr-10 text-sm text-white placeholder-gray-500 outline-none transition-all duration-150"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-gray-500 hover:text-white"
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all duration-150 flex items-center justify-center"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
              ) : (
                'Sign In'
              )}
            </button>
          </form>

          {/* Divider */}
          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-gray-800"></div>
            <span className="flex-shrink mx-3 text-[10px] text-gray-500 font-bold uppercase tracking-wider">Or Quick Play</span>
            <div className="flex-grow border-t border-gray-800"></div>
          </div>

          {/* Guest Login */}
          <button
            onClick={handleDemoLogin}
            disabled={loading}
            className="w-full py-2.5 bg-[#0e172e] hover:bg-indigo-950/45 text-indigo-300 rounded-xl font-semibold text-sm border border-indigo-500/20 transition-all duration-150 flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 fill-indigo-400 text-indigo-400" />
            Enter with Guest Demo Mode
          </button>
        </div>

        {/* Link to Register */}
        <p className="text-center text-xs text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">
            Register here
          </Link>
        </p>
      </div>
    </div>
  )
}

export default Login
