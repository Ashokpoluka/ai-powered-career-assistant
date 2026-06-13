import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { geminiService } from '../services/geminiService'
import { Link } from 'react-router-dom'
import { 
  TrendingUp, 
  Sparkles, 
  CheckCircle, 
  AlertCircle, 
  BookOpen, 
  HelpCircle,
  Clock,
  Target,
  Zap,
  ChevronRight
} from 'lucide-react'

export const SkillGap = () => {
  const { profile } = useAuth()
  const { showToast } = useToast()

  const [role, setRole] = useState('')
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState(null)

  const roles = [
    'Software Engineer',
    'Java Developer',
    'Full Stack Developer',
    'Frontend Developer',
    'Backend Developer',
    'Data Analyst',
    'AI Engineer',
    'DevOps Engineer',
    'Cloud Architect',
    'Mobile Developer'
  ]

  const handleAnalyze = async () => {
    if (!role) {
      showToast('Please select a target role first.', 'warning')
      return
    }

    const currentSkills = profile?.skills || []
    setLoading(true)
    setResults(null)
    
    try {
      const data = await geminiService.analyzeSkillGap(role, currentSkills)
      setResults(data)
      showToast('Skill gap analysis complete!', 'success')
    } catch (error) {
      console.error(error)
      showToast('Failed to analyze skill gap.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const matchPercent = results
    ? Math.round((results.existingSkills.length / (results.existingSkills.length + results.missingSkills.length)) * 100)
    : 0

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          Skill Gap Analysis
          <TrendingUp className="w-8 h-8 text-indigo-400" />
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Compare your current skills against what hiring managers expect for your target role.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Panel */}
        <div className="lg:col-span-1 space-y-5">
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5">
            <h3 className="font-bold text-sm text-white">Analysis Settings</h3>
            
            <div className="space-y-1.5">
              <label className="text-xs text-gray-400 font-medium">Select Target Role</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none cursor-pointer hover:border-gray-700 transition-colors"
              >
                <option value="">-- Choose a Role --</option>
                {roles.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* Current skills preview */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <p className="text-xs text-gray-400 font-semibold">Your Current Skills</p>
                <Link to="/profile" className="text-[10px] text-indigo-400 hover:text-indigo-300 flex items-center gap-0.5 transition-colors">
                  Edit <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
              {profile?.skills && profile.skills.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {profile.skills.map(s => (
                    <span key={s} className="px-2 py-1 bg-slate-900 border border-gray-800 text-gray-300 rounded-lg text-[10px] font-medium">
                      {s}
                    </span>
                  ))}
                </div>
              ) : (
                <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl">
                  <p className="text-[11px] text-amber-400">
                    No skills listed. <Link to="/profile" className="font-bold underline">Add skills</Link> for better accuracy.
                  </p>
                </div>
              )}
            </div>

            {loading ? (
              <div className="p-4 bg-slate-950/40 border border-gray-900 rounded-xl flex items-center justify-center gap-3">
                <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-xs text-indigo-400 font-medium">Analyzing skill match...</span>
              </div>
            ) : (
              <button
                onClick={handleAnalyze}
                disabled={!role}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 text-white rounded-xl font-semibold text-xs shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
              >
                <Sparkles className="w-4 h-4" />
                Analyze Skill Gap
              </button>
            )}
          </div>

          {/* Tips card */}
          <div className="p-4 border border-indigo-500/10 bg-indigo-950/20 rounded-xl space-y-2">
            <p className="text-xs font-bold text-gray-200 flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-indigo-400" />
              Pro Tip
            </p>
            <p className="text-[11px] text-gray-400 leading-relaxed">
              Keep your skills profile updated in Settings to get the most accurate gap analysis. Focus on <span className="text-indigo-300 font-semibold">Priority Skills</span> first — they have the highest recruiter demand.
            </p>
          </div>
        </div>

        {/* Right Results Panel */}
        <div className="lg:col-span-2">
          {results ? (
            <div className="space-y-5 animate-fade-in">
              
              {/* Match Percentage Banner */}
              <div className="p-5 border border-gray-800 bg-gradient-to-br from-[#0d1225] to-[#0a0f1d] rounded-2xl">
                <div className="flex flex-col sm:flex-row items-center gap-5">
                  
                  {/* Circle progress */}
                  <div className="relative w-24 h-24 flex items-center justify-center flex-shrink-0">
                    <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
                      <circle cx="50" cy="50" r="40" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                      <circle
                        cx="50" cy="50" r="40"
                        stroke={matchPercent >= 70 ? '#10b981' : matchPercent >= 40 ? '#f59e0b' : '#ef4444'}
                        strokeWidth="8" fill="transparent"
                        strokeLinecap="round"
                        strokeDasharray={251.2}
                        strokeDashoffset={251.2 - (251.2 * matchPercent) / 100}
                        className="score-ring-animated"
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-xl font-extrabold text-white">{matchPercent}%</span>
                    </div>
                  </div>

                  <div className="text-center sm:text-left space-y-1.5">
                    <p className="font-extrabold text-lg text-white">Skill Match for <span className="text-indigo-400">{role}</span></p>
                    <p className="text-xs text-gray-400 leading-relaxed">
                      You have {results.existingSkills.length} of {results.existingSkills.length + results.missingSkills.length} required skills. 
                      {results.missingSkills.length > 0 ? ` ${results.missingSkills.length} gaps identified.` : ' You match all requirements!'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Existing vs Missing Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                <div className="p-5 border border-emerald-500/15 bg-emerald-500/5 rounded-2xl space-y-3">
                  <h4 className="font-bold text-xs text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    Skills You Have ({results.existingSkills.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {results.existingSkills.map((sk) => (
                      <span key={sk} className="px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 rounded-lg text-xs font-semibold">
                        {sk}
                      </span>
                    ))}
                    {results.existingSkills.length === 0 && (
                      <p className="text-[10px] text-gray-500 italic">No matching skills found. Add skills in your profile.</p>
                    )}
                  </div>
                </div>

                <div className="p-5 border border-rose-500/15 bg-rose-500/5 rounded-2xl space-y-3">
                  <h4 className="font-bold text-xs text-rose-400 flex items-center gap-1.5">
                    <AlertCircle className="w-4 h-4" />
                    Skills to Learn ({results.missingSkills.length})
                  </h4>
                  <div className="flex flex-wrap gap-1.5">
                    {results.missingSkills.map((sk) => (
                      <span key={sk} className="px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-300 rounded-lg text-xs font-semibold">
                        {sk}
                      </span>
                    ))}
                    {results.missingSkills.length === 0 && (
                      <p className="text-[10px] text-gray-500 italic">You match all basic requirements!</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Priority Skills */}
              {results.prioritySkills?.length > 0 && (
                <div className="p-5 border border-indigo-500/20 bg-indigo-950/25 rounded-2xl space-y-3">
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-indigo-400" />
                    <h4 className="font-bold text-xs text-indigo-400">High Priority Skills — Learn These First</h4>
                  </div>
                  <p className="text-[10px] text-gray-400">
                    These skills are most in-demand for the <strong className="text-gray-300">{role}</strong> role and will maximize your recruiter visibility.
                  </p>
                  <div className="flex flex-wrap gap-2 pt-1">
                    {results.prioritySkills.map(s => (
                      <span key={s} className="px-3 py-1.5 bg-indigo-600/25 border border-indigo-500/40 text-indigo-200 rounded-xl text-xs font-bold flex items-center gap-1.5">
                        <Zap className="w-3 h-3 fill-indigo-400 text-indigo-400" />
                        {s}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* Learning Recommendations */}
              <div className="p-5 border border-gray-800/80 bg-[#0a0f1d]/30 rounded-2xl space-y-4">
                <h4 className="font-bold text-xs text-indigo-400 flex items-center gap-1.5">
                  <BookOpen className="w-4 h-4" />
                  Step-by-Step Learning Path
                </h4>

                <div className="space-y-3">
                  {results.learningRecommendations.map((rec, idx) => (
                    <div 
                      key={idx} 
                      className="p-4 bg-[#03060d] border border-gray-900 rounded-xl flex flex-col sm:flex-row justify-between gap-3 sm:items-center hover:border-gray-800 transition-all"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{idx + 1}</span>
                        <div className="space-y-0.5">
                          <p className="font-semibold text-xs text-white">{rec.skill}</p>
                          <p className="text-[10px] text-gray-400 flex items-center gap-1">
                            <HelpCircle className="w-3 h-3 text-gray-500" />
                            {rec.resource}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 text-indigo-300 text-xs font-bold bg-indigo-950/45 px-3 py-1.5 rounded-lg border border-indigo-700/20 flex-shrink-0 self-start sm:self-auto">
                        <Clock className="w-3.5 h-3.5" />
                        {rec.duration}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] border border-dashed border-gray-800 bg-[#0a0f1d]/20 rounded-2xl flex flex-col items-center justify-center text-center p-10 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                <TrendingUp className="w-8 h-8 text-gray-600" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-400">Analysis Pending</h3>
                <p className="text-xs text-gray-500 mt-2 max-w-sm leading-relaxed">
                  Select your target career role on the left and click <strong className="text-gray-400">"Analyze Skill Gap"</strong> to see your match percentage and learning path.
                </p>
              </div>
              <div className="flex flex-wrap justify-center gap-2 pt-1">
                {['Skill Match %', 'Learning Path', 'Priority Skills', 'Resources'].map(tag => (
                  <span key={tag} className="px-2.5 py-1 bg-gray-900 border border-gray-800 text-gray-500 rounded-lg text-[10px]">{tag}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default SkillGap
