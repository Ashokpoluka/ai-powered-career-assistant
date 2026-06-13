import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { geminiService } from '../services/geminiService'
import { supabase } from '../services/supabaseClient'
import { 
  Code, 
  Sparkles, 
  Award, 
  Compass, 
  Cpu, 
  ChevronRight
} from 'lucide-react'

export const ProjectRecs = () => {
  const { profile, user, isDemo } = useAuth()
  const { showToast } = useToast()

  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(false)
  const [projects, setProjects] = useState([])

  const goals = [
    'Java Developer',
    'Full Stack Developer',
    'AI Engineer',
    'Data Scientist',
    'Mobile Developer'
  ]

  const handleGenerate = async () => {
    if (!goal) {
      showToast('Please select a career goal.', 'warning')
      return
    }

    setLoading(true)
    setProjects([])

    const skills = profile?.skills || []

    try {
      const data = await geminiService.recommendProjects(goal, skills)
      setProjects(data)
      showToast('Project recommendations generated!', 'success')

      // Persist to Supabase (live mode) or localStorage (demo)
      if (!isDemo && user) {
        await supabase.from('project_recommendations').insert({
          user_id: user.id,
          career_goal: goal,
          skills_used: skills,
          recommendations: data
        })
      }
      // Update count for dashboard (works in both modes)
      const currentCount = parseInt(localStorage.getItem('demo_projects_count') || '0', 10)
      localStorage.setItem('demo_projects_count', (currentCount + 2).toString())
    } catch (error) {
      console.error(error)
      showToast('Failed to generate projects.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const getDifficultyColor = (diff) => {
    switch (diff) {
      case 'Advanced':
        return 'text-rose-400 bg-rose-500/10 border-rose-500/20'
      case 'Intermediate':
        return 'text-amber-400 bg-amber-500/10 border-amber-500/20'
      case 'Beginner':
      default:
        return 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20'
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          Project Recommendations
          <Code className="w-8 h-8 text-indigo-400" />
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Generate custom project blueprints tailored to your career goal and current technical capabilities.
        </p>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Parameter card */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-white">Target Parameters</h3>
            
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Select Career Target</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none"
              >
                <option value="">-- Select Target --</option>
                {goals.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="p-3 bg-slate-950/40 border border-gray-900 rounded-xl flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-[11px] text-indigo-400 font-medium">Analyzing stacks...</span>
              </div>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={!goal}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 text-white rounded-xl font-semibold text-xs shadow-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Generate Blueprints
              </button>
            )}
          </div>
        </div>

        {/* Right blueprints displays */}
        <div className="lg:col-span-2">
          {projects.length > 0 ? (
            <div className="grid grid-cols-1 gap-6 animate-fade-in">
              {projects.map((p, idx) => (
                <div 
                  key={idx} 
                  className="p-6 border border-gray-800/80 bg-[#0a0f1d]/45 rounded-2xl space-y-5 hover:border-gray-700/60 transition-all"
                >
                  
                  {/* Title and difficulty */}
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <h4 className="font-extrabold text-sm text-white flex items-center gap-2">
                        <Cpu className="w-5 h-5 text-indigo-400" />
                        {p.title}
                      </h4>
                      <p className="text-[11px] text-gray-400 leading-relaxed max-w-xl">{p.description}</p>
                    </div>
                    
                    <span className={`px-2.5 py-1 border rounded-lg text-[9px] font-bold uppercase tracking-wider ${getDifficultyColor(p.difficulty)}`}>
                      {p.difficulty}
                    </span>
                  </div>

                  {/* Core Stacks */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Tech Stack Configuration</p>
                    <div className="flex flex-wrap gap-1.5">
                      {p.technologies.map(tech => (
                        <span key={tech} className="px-2 py-1 bg-slate-950 border border-gray-900 text-gray-400 rounded-lg text-[10px]">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Features blueprint */}
                  <div className="space-y-2">
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Essential Features Checklist</p>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {p.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center gap-2 text-xs text-gray-300">
                          <ChevronRight className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                          {feat}
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Resume value */}
                  <div className="p-4 bg-indigo-950/20 border border-indigo-500/10 rounded-xl flex items-start gap-3">
                    <Award className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                    <div className="space-y-0.5">
                      <p className="text-[10px] font-bold text-indigo-300 uppercase tracking-wider">Resume Impact Value</p>
                      <p className="text-[11px] text-gray-400 leading-normal">{p.resumeValue}</p>
                    </div>
                  </div>

                </div>
              ))}
            </div>
          ) : (
            <div className="h-full min-h-[350px] border border-gray-800 bg-[#0a0f1d]/20 rounded-2xl flex flex-col items-center justify-center text-center p-8">
              <Compass className="w-12 h-12 text-gray-700 mb-3" />
              <h3 className="font-bold text-sm text-gray-400">No Projects Suggested Yet</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm">
                Select your parameters on the settings card, then click "Generate Blueprints" to generate custom portfolio templates.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  )
}

export default ProjectRecs
