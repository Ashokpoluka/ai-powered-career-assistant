import { useState } from 'react'
import { Link, useNavigate, useLocation, Outlet } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { isGeminiConfigured } from '../services/geminiService'
import { 
  LayoutDashboard, 
  MessageSquare, 
  FileText, 
  BarChart3, 
  Award, 
  Map, 
  Code, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  Sparkles,
  Zap,
  Bot
} from 'lucide-react'

export const DashboardLayout = () => {
  const { user, profile, signOut, isDemo, toggleDemoMode } = useAuth()
  const { showToast } = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const navigation = [
    { name: 'Dashboard', href: '/dashboard', icon: LayoutDashboard },
    { name: 'AI Career Chat', href: '/chat', icon: MessageSquare },
    { name: 'Resume Analyzer', href: '/resume', icon: FileText },
    { name: 'Skill Gap Analysis', href: '/skill-gap', icon: BarChart3 },
    { name: 'Interview Prep', href: '/interview', icon: Award },
    { name: 'Career Roadmap', href: '/roadmap', icon: Map },
    { name: 'Project Recs', href: '/projects', icon: Code },
    { name: 'Profile Settings', href: '/profile', icon: Settings },
  ]

  const handleLogout = async () => {
    const { error } = await signOut()
    if (!error) {
      showToast('Logged out successfully!', 'success')
      navigate('/')
    } else {
      showToast('Logout failed: ' + error.message, 'error')
    }
  }

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen)
  const closeMobileMenu = () => setMobileMenuOpen(false)

  return (
    <div className="min-h-screen bg-[#070a13] text-gray-100 flex flex-col md:flex-row">
      
      {/* Sidebar for Desktop */}
      <aside className="hidden md:flex md:flex-col md:w-64 bg-[#0a0f1d] border-r border-gray-800/60 flex-shrink-0">
        {/* Brand Logo */}
        <div className="h-16 flex items-center gap-2 px-6 border-b border-gray-800/60">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-bold text-base bg-gradient-to-r from-white via-gray-100 to-indigo-300 bg-clip-text text-transparent">
            Career AI
          </span>
        </div>

        {/* Navigation Links */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto no-scrollbar">
          {navigation.map((item) => {
            const isActive = location.pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-indigo-600/20 to-violet-600/10 text-indigo-400 border-l-2 border-indigo-500 pl-3.5'
                    : 'text-gray-400 hover:bg-gray-800/40 hover:text-gray-200'
                }`}
              >
                <Icon className={`w-5 h-5 ${isActive ? 'text-indigo-400' : 'text-gray-500'}`} />
                {item.name}
              </Link>
            )
          })}
        </nav>

        {/* Demo Mode Warning in Sidebar */}
        {isDemo && (
          <div className="mx-4 my-2 p-3 bg-indigo-950/40 border border-indigo-800/30 rounded-xl flex flex-col gap-2">
            <div className="flex items-center gap-1.5 text-xs text-indigo-300 font-semibold">
              <Zap className="w-3.5 h-3.5 fill-indigo-400 text-indigo-400" />
              Demo Mode Active
            </div>
            <p className="text-[10px] text-indigo-400 leading-normal">
              Using local database storage. API queries are mock.
            </p>
            <button
              onClick={toggleDemoMode}
              className="text-[10px] text-center w-full py-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 rounded border border-indigo-700/30 transition-all font-medium"
            >
              Switch to Live Supabase
            </button>
          </div>
        )}

        {/* Gemini AI Status Indicator */}
        <div className={`mx-4 mb-2 p-2.5 rounded-xl border flex items-center gap-2 text-[10px] font-semibold ${
          isGeminiConfigured()
            ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-300'
            : 'bg-amber-950/30 border-amber-500/20 text-amber-300'
        }`}>
          <Bot className="w-3.5 h-3.5 flex-shrink-0" />
          <span className="flex-1">
            {isGeminiConfigured() ? 'Gemini AI: Live' : 'Gemini AI: Demo Mode'}
          </span>
          {!isGeminiConfigured() && (
            <Link to="/profile" className="text-amber-400 underline hover:text-amber-200 transition-colors">
              Fix
            </Link>
          )}
        </div>

        {/* User Profile Summary at bottom */}
        <div className="p-4 border-t border-gray-800/60 flex items-center justify-between">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="w-9 h-9 rounded-full bg-indigo-950 border border-indigo-500/30 flex items-center justify-center text-indigo-400 font-semibold flex-shrink-0">
              {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden">
              <p className="text-xs font-semibold text-gray-200 truncate">{profile?.name || 'User'}</p>
              <p className="text-[10px] text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={handleLogout}
            title="Log Out"
            className="p-2 text-gray-500 hover:text-rose-400 rounded-lg hover:bg-gray-800/40 transition-colors"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </aside>

      {/* Sidebar for Mobile */}
      <div className="md:hidden bg-[#0a0f1d] border-b border-gray-800/60 h-16 flex items-center justify-between px-6 z-50 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center">
            <Sparkles className="w-4.5 h-4.5 text-white" />
          </div>
          <span className="font-bold text-base bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent">
            Career AI
          </span>
        </div>
        <button
          onClick={toggleMobileMenu}
          className="p-2 text-gray-400 hover:text-white hover:bg-gray-800/40 rounded-lg transition-colors"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-40 flex md:hidden">
          <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={closeMobileMenu} />
          
          <aside className="relative flex flex-col w-72 max-w-xs bg-[#0a0f1d] h-full shadow-2xl p-4 border-r border-gray-800/60 z-50">
            <div className="flex items-center justify-between pb-6 border-b border-gray-800/60 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center">
                  <Sparkles className="w-4.5 h-4.5 text-white" />
                </div>
                <span className="font-bold text-base text-white">Career AI</span>
              </div>
              <button onClick={closeMobileMenu} className="text-gray-400 hover:text-white p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <nav className="flex-1 space-y-1 overflow-y-auto no-scrollbar">
              {navigation.map((item) => {
                const isActive = location.pathname === item.href
                const Icon = item.icon
                return (
                  <Link
                    key={item.name}
                    to={item.href}
                    onClick={closeMobileMenu}
                    className={`flex items-center gap-3 px-4 py-3 text-sm font-medium rounded-xl transition-all duration-200 ${
                      isActive
                        ? 'bg-gradient-to-r from-indigo-600/20 to-violet-600/10 text-indigo-400 border-l-2 border-indigo-500'
                        : 'text-gray-400 hover:bg-gray-800/40 hover:text-gray-200'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    {item.name}
                  </Link>
                )
              })}
            </nav>

            {isDemo && (
              <div className="p-3 bg-indigo-950/40 border border-indigo-800/30 rounded-xl mb-4 flex flex-col gap-2">
                <div className="flex items-center gap-1.5 text-xs text-indigo-300 font-semibold">
                  <Zap className="w-3.5 h-3.5 fill-indigo-400 text-indigo-400" />
                  Demo Mode
                </div>
                <button
                  onClick={() => { toggleDemoMode(); closeMobileMenu(); }}
                  className="text-[10px] text-center w-full py-1 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 rounded border border-indigo-700/30 font-medium"
                >
                  Switch to Live
                </button>
              </div>
            )}

            <div className="pt-4 border-t border-gray-800/60 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-indigo-950 flex items-center justify-center text-indigo-400 font-semibold">
                  {profile?.name ? profile.name.charAt(0).toUpperCase() : 'U'}
                </div>
                <div>
                  <p className="text-xs font-semibold text-gray-200">{profile?.name || 'User'}</p>
                  <p className="text-[10px] text-gray-500">{user?.email}</p>
                </div>
              </div>
              <button
                onClick={() => { closeMobileMenu(); handleLogout(); }}
                className="p-2 text-gray-500 hover:text-rose-400 rounded-lg hover:bg-gray-800/40"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Pane */}
      <main className="flex-1 flex flex-col overflow-y-auto min-h-0 bg-[#070a13] relative">
        {/* Subtle Background Glows */}
        <div className="absolute top-0 right-1/4 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute bottom-10 left-1/4 w-[350px] h-[350px] bg-violet-600/5 rounded-full blur-[90px] pointer-events-none" />

        <div className="flex-1 px-4 py-8 md:px-8 max-w-7xl w-full mx-auto relative z-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default DashboardLayout
