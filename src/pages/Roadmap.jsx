import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { geminiService } from '../services/geminiService'
import { supabase } from '../services/supabaseClient'
import { 
  Map, 
  Sparkles, 
  CheckSquare, 
  Square,
  Award,
  Code,
  Calendar,
  Grid,
  Zap,
  Info
} from 'lucide-react'

export const Roadmap = () => {
  const { user, isDemo } = useAuth()
  const { showToast } = useToast()

  const [goal, setGoal] = useState('')
  const [loading, setLoading] = useState(false)
  const [roadmap, setRoadmap] = useState(null)
  
  // Track topic checklists
  const [completedTopics, setCompletedTopics] = useState({})

  const goals = [
    'Java Developer',
    'Full Stack Developer',
    'AI Engineer',
    'Data Scientist',
    'DevOps Cloud Engineer'
  ]

  // Retrieve saved roadmap on mount
  useEffect(() => {
    const fetchSavedRoadmap = async () => {
      if (isDemo) {
        const stored = localStorage.getItem('demo_saved_roadmap')
        if (stored) {
          const parsed = JSON.parse(stored)
          setRoadmap(parsed.roadmap)
          setGoal(parsed.goal)
          setCompletedTopics(JSON.parse(localStorage.getItem('demo_roadmap_completed_topics') || '{}'))
        }
        return
      }

      // Supabase
      try {
        const { data, error } = await supabase
          .from('roadmaps')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)

        if (error) throw error
        if (data && data.length > 0) {
          setRoadmap(data[0].roadmap)
          setGoal(data[0].goal)
        }
      } catch (err) {
        console.error('Failed to load saved roadmap:', err)
      }
    }

    if (user) {
      fetchSavedRoadmap()
    }
  }, [user, isDemo])

  const handleGenerate = async () => {
    if (!goal) {
      showToast('Please select a career goal.', 'warning')
      return
    }

    setLoading(true)
    setRoadmap(null)
    setCompletedTopics({})

    try {
      const data = await geminiService.generateRoadmap(goal)
      setRoadmap(data)
      showToast('Roadmap generated successfully!', 'success')

      // Save to database / local
      if (isDemo) {
        localStorage.setItem('demo_saved_roadmap', JSON.stringify({ goal, roadmap: data }))
        localStorage.setItem('demo_roadmaps_count', '1')
        localStorage.removeItem('demo_roadmap_completed_topics')
      } else {
        await supabase.from('roadmaps').insert({
          user_id: user.id,
          goal,
          roadmap: data
        })
      }
    } catch (error) {
      console.error(error)
      showToast('Failed to generate learning roadmap.', 'error')
    } finally {
      setLoading(false)
    }
  }

  const toggleTopic = (topicKey) => {
    const updated = {
      ...completedTopics,
      [topicKey]: !completedTopics[topicKey]
    }
    setCompletedTopics(updated)
    localStorage.setItem('demo_roadmap_completed_topics', JSON.stringify(updated))
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          Career Roadmap Generator
          <Map className="w-8 h-8 text-indigo-400" />
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Formulate a detailed preparation and learning roadmap. Track monthly subjects, certifications, and target portfolio milestones.
        </p>
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Settings column */}
        <div className="lg:col-span-1 space-y-6">
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-white">Roadmap Parameters</h3>
            
            <div className="space-y-1">
              <label className="text-xs text-gray-400">Select Career Objective</label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none"
              >
                <option value="">-- Select Target Profile --</option>
                {goals.map(g => (
                  <option key={g} value={g}>{g}</option>
                ))}
              </select>
            </div>

            {loading ? (
              <div className="p-3 bg-slate-950/40 border border-gray-900 rounded-xl flex items-center justify-center gap-2">
                <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                <span className="text-[11px] text-indigo-400 font-medium">Drafting Roadmap...</span>
              </div>
            ) : (
              <button
                onClick={handleGenerate}
                disabled={!goal}
                className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 text-white rounded-xl font-semibold text-xs shadow-lg transition-colors flex items-center justify-center gap-1.5"
              >
                <Sparkles className="w-4 h-4" />
                Generate Roadmap
              </button>
            )}
          </div>
          
          {roadmap && (
            <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-4">
              <h4 className="font-bold text-xs text-white">Recommended Resources</h4>
              
              <div className="space-y-3 text-xs">
                
                {/* Tech stacks */}
                <div className="space-y-1">
                  <p className="font-bold text-[10px] text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                    <Grid className="w-3.5 h-3.5" />
                    Stack Toolkit
                  </p>
                  <div className="flex flex-wrap gap-1">
                    {roadmap.recommendedTechnologies?.map(t => (
                      <span key={t} className="px-2 py-0.5 bg-slate-950 border border-gray-900 text-gray-400 rounded text-[10px]">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Certifications */}
                <div className="space-y-1 pt-2">
                  <p className="font-bold text-[10px] text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                    <Award className="w-3.5 h-3.5" />
                    Certs to Acquire
                  </p>
                  <ul className="space-y-1 text-gray-400 pl-1 list-disc list-inside">
                    {roadmap.recommendedCertifications?.map((c, i) => (
                      <li key={i} className="truncate">{c}</li>
                    ))}
                  </ul>
                </div>

              </div>
            </div>
          )}
        </div>

        {/* Roadmap details column */}
        <div className="lg:col-span-2">
          {roadmap ? (
            <div className="space-y-6 animate-fade-in">
              
              {/* Monthly list */}
              <div className="space-y-6 relative border-l-2 border-indigo-500/20 pl-6 ml-4">
                
                {roadmap.months.map((m, monthIdx) => (
                  <div key={monthIdx} className="relative space-y-4">
                    
                    {/* Circle Node */}
                    <div className="absolute -left-[35px] top-1.5 w-6 h-6 rounded-full bg-[#070a13] border-2 border-indigo-500 flex items-center justify-center text-[10px] text-indigo-400 font-bold">
                      {monthIdx + 1}
                    </div>

                    <div className="p-5 border border-gray-800 bg-[#0a0f1d]/40 rounded-2xl space-y-4">
                      
                      {/* Title */}
                      <div className="flex justify-between items-center border-b border-gray-800 pb-2">
                        <h4 className="font-extrabold text-sm text-white flex items-center gap-1.5">
                          <Calendar className="w-4 h-4 text-indigo-400" />
                          {m.month}
                        </h4>
                      </div>

                      {/* Topics Checklist */}
                      <div className="space-y-2.5">
                        <p className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Subjects to Cover</p>
                        <div className="space-y-2">
                          {m.topics.map((topic, tIdx) => {
                            const topicKey = `${monthIdx}-${tIdx}`
                            const isCompleted = !!completedTopics[topicKey]
                            return (
                              <button
                                key={tIdx}
                                onClick={() => toggleTopic(topicKey)}
                                className="w-full flex items-center gap-3 p-2 bg-[#04060b] border border-gray-900 rounded-xl text-left text-xs hover:border-indigo-500/30 transition-all group"
                              >
                                {isCompleted ? (
                                  <CheckSquare className="w-4.5 h-4.5 text-indigo-400 flex-shrink-0" />
                                ) : (
                                  <Square className="w-4.5 h-4.5 text-gray-600 group-hover:text-indigo-400 flex-shrink-0" />
                                )}
                                <span className={isCompleted ? 'line-through text-gray-500' : 'text-gray-300'}>
                                  {topic}
                                </span>
                              </button>
                            )
                          })}
                        </div>
                      </div>

                      {/* Month Projects and Certifications details */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-gray-850">
                        <div className="p-3 bg-slate-950/40 border border-gray-900 rounded-xl space-y-1">
                          <p className="font-bold text-[9px] text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                            <Code className="w-3.5 h-3.5" />
                            Target Project
                          </p>
                          <p className="text-[11px] text-gray-300 leading-relaxed">{m.project}</p>
                        </div>
                        <div className="p-3 bg-slate-950/40 border border-gray-900 rounded-xl space-y-1">
                          <p className="font-bold text-[9px] text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                            <Award className="w-3.5 h-3.5" />
                            Certification Milestone
                          </p>
                          <p className="text-[11px] text-gray-300 leading-relaxed">{m.certification}</p>
                        </div>
                      </div>

                    </div>
                  </div>
                ))}
              </div>

              {/* Placement checklist */}
              <div className="p-6 border border-gray-800 bg-[#0a0f1d]/30 rounded-2xl space-y-3">
                <h4 className="font-bold text-xs text-indigo-400 flex items-center gap-1.5 border-b border-gray-800/60 pb-2">
                  <Zap className="w-4.5 h-4.5 fill-indigo-400 text-indigo-400" />
                  Placement Preparation Action Roadmap
                </h4>
                <p className="text-xs text-gray-300 leading-relaxed whitespace-pre-line bg-[#03050c] p-4 rounded-xl border border-gray-900/60">
                  {roadmap.placementRoadmap}
                </p>
              </div>

            </div>
          ) : (
            <div className="h-full min-h-[350px] border border-gray-800 bg-[#0a0f1d]/20 rounded-2xl flex flex-col items-center justify-center text-center p-8">
              <Info className="w-12 h-12 text-gray-700 mb-3" />
              <h3 className="font-bold text-sm text-gray-400">Roadmap Pending Generation</h3>
              <p className="text-xs text-gray-500 mt-1 max-w-sm">
                Select your target career goal on the left panel, and click "Generate Roadmap" to let the AI map out your custom preparation schedule.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  )
}

export default Roadmap
