import { Link } from 'react-router-dom'
import { Home, ArrowLeft, Sparkles, Search } from 'lucide-react'

export const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#030712] flex flex-col items-center justify-center px-6 relative overflow-hidden">
      
      {/* Background Glows */}
      <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] bg-indigo-600/8 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-[300px] h-[300px] bg-violet-600/8 rounded-full blur-[100px] pointer-events-none" />

      <div className="text-center space-y-6 relative z-10 max-w-md animate-fade-in">
        
        {/* Icon */}
        <div className="flex justify-center">
          <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center">
            <Search className="w-10 h-10 text-indigo-400" />
          </div>
        </div>

        {/* 404 */}
        <div>
          <p className="text-8xl font-black text-transparent bg-gradient-to-r from-indigo-400 via-violet-400 to-teal-400 bg-clip-text leading-none">404</p>
          <h1 className="text-2xl font-bold text-white mt-3">Page Not Found</h1>
          <p className="text-gray-400 text-sm mt-2 leading-relaxed">
            The page you're looking for doesn't exist or has been moved. Head back to the dashboard to continue your career journey.
          </p>
        </div>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
          <Link
            to="/dashboard"
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all duration-200"
          >
            <Home className="w-4 h-4" />
            Go to Dashboard
          </Link>
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-gray-300 rounded-xl font-semibold text-sm border border-gray-800 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>

        {/* Brand */}
        <div className="flex items-center justify-center gap-2 pt-4">
          <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-sm font-bold text-gray-400">Career AI</span>
        </div>
      </div>
    </div>
  )
}

export default NotFound
