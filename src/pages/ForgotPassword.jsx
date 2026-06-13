import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { Sparkles, Mail, ArrowLeft } from 'lucide-react'

export const ForgotPassword = () => {
  const { resetPassword } = useAuth()
  const { showToast } = useToast()

  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) {
      showToast('Please enter your email address', 'warning')
      return
    }

    setLoading(true)
    const { error } = await resetPassword(email)
    setLoading(false)

    if (error) {
      showToast(error.message || 'Failed to send password reset email.', 'error')
    } else {
      setSubmitted(true)
      showToast('Password reset link sent to your email!', 'success')
    }
  }

  return (
    <div className="min-h-screen bg-[#030712] flex flex-col justify-center items-center px-4 relative overflow-hidden">
      
      {/* Decorative Background Glow */}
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
          <h2 className="text-2xl font-bold tracking-tight text-white pt-2">Reset your password</h2>
          <p className="text-sm text-gray-400">We will email you a link to reset your password.</p>
        </div>

        {/* Card Body */}
        <div className="bg-[#0a0f1d]/75 border border-gray-800/80 rounded-2xl p-6 shadow-2xl backdrop-blur-xl space-y-5">
          
          {!submitted ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              
              {/* Email Address */}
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

              {/* Submit */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all duration-150 flex items-center justify-center"
              >
                {loading ? (
                  <div className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  'Send Reset Link'
                )}
              </button>
            </form>
          ) : (
            <div className="text-center py-4 space-y-3">
              <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto border border-emerald-500/20">
                <Mail className="w-6 h-6" />
              </div>
              <h3 className="font-bold text-sm text-white">Check your email</h3>
              <p className="text-xs text-gray-400 max-w-xs mx-auto leading-relaxed">
                We have sent password reset instructions to **{email}**. Please follow the link in your email to update your credentials.
              </p>
            </div>
          )}

          {/* Divider */}
          <div className="border-t border-gray-800 pt-4 flex justify-center">
            <Link 
              to="/login" 
              className="inline-flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to Sign In
            </Link>
          </div>

        </div>

      </div>
    </div>
  )
}

export default ForgotPassword
