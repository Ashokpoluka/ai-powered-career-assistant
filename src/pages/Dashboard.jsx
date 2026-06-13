import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { supabase } from '../services/supabaseClient'
import { SkeletonDashboard } from '../components/Skeleton'
import { 
  Sparkles, 
  FileText, 
  Map, 
  Award, 
  Code, 
  Zap, 
  Activity, 
  Plus,
  ArrowRight,
  MessageSquare,
  BarChart3,
  ChevronRight,
  Target,
  Clock,
  Trophy
} from 'lucide-react'

export const Dashboard = () => {
  const { user, profile, isDemo } = useAuth()
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({
    resumeScore: 0,
    resumeName: 'No Resume Uploaded',
    roadmapsCount: 0,
    interviewsCount: 0,
    projectsCount: 0
  })
  const [activities, setActivities] = useState([])
  const [insights, setInsights] = useState([])

  const generateInsights = (prof, score) => {
    const arr = []
    
    if (!score || score === 0) {
      arr.push({
        id: 'i1',
        title: 'Analyze Your Resume',
        text: 'Upload your PDF resume to calculate your ATS score and get optimization recommendations.',
        link: '/resume',
        linkText: 'Upload Now'
      })
    } else if (score < 75) {
      arr.push({
        id: 'i1',
        title: 'ATS Score Warning',
        text: 'Your resume score is under 75. Update bullet points with quantitative results to bypass ATS filters.',
        link: '/resume',
        linkText: 'View Report'
      })
    } else {
      arr.push({
        id: 'i1',
        title: 'Strong Resume Foundation',
        text: 'Your resume meets standard scoring. Run mock interviews to prepare for corporate placements.',
        link: '/interview',
        linkText: 'Start Practice'
      })
    }

    if (!prof?.career_goal) {
      arr.push({
        id: 'i2',
        title: 'Set Your Career Goal',
        text: 'Update your profile target role to receive personalized skill comparisons and project ideas.',
        link: '/profile',
        linkText: 'Update Profile'
      })
    } else {
      arr.push({
        id: 'i2',
        title: `Skill Gaps for ${prof.career_goal}`,
        text: 'Check if your current skills match recruiter requirements for your target role.',
        link: '/skill-gap',
        linkText: 'Analyze Gaps'
      })
    }

    setInsights(arr)
  }

  useEffect(() => {
    const fetchDashboardData = async () => {
      setLoading(true)
      
      if (isDemo) {
        const storedAnalysis = localStorage.getItem('demo_resume_analysis')
        const parsedAnalysis = storedAnalysis ? JSON.parse(storedAnalysis) : null
        
        const roadmapsCount = parseInt(localStorage.getItem('demo_roadmaps_count') || '0', 10)
        const interviewsCount = parseInt(localStorage.getItem('demo_interviews_count') || '0', 10)
        const projectsCount = parseInt(localStorage.getItem('demo_projects_count') || '0', 10)

        setStats({
          resumeScore: parsedAnalysis?.score || 0,
          resumeName: parsedAnalysis?.resume_name || 'No Resume Uploaded',
          roadmapsCount,
          interviewsCount,
          projectsCount
        })

        const mockActivities = []
        if (parsedAnalysis) {
          mockActivities.push({
            id: '1',
            type: 'resume',
            icon: FileText,
            text: `Analyzed resume: "${parsedAnalysis.resume_name}"`,
            time: 'Recently',
            color: 'text-blue-400'
          })
        }
        if (roadmapsCount > 0) {
          mockActivities.push({
            id: '2',
            type: 'roadmap',
            icon: Map,
            text: 'Generated roadmap for ' + (profile?.career_goal || 'Full Stack Developer'),
            time: 'Recently',
            color: 'text-amber-400'
          })
        }
        if (profile?.skills?.length > 0) {
          mockActivities.push({
            id: '3',
            type: 'profile',
            icon: BarChart3,
            text: `Updated skills: ${profile.skills.slice(0, 3).join(', ')}`,
            time: '1 day ago',
            color: 'text-emerald-400'
          })
        }
        setActivities(mockActivities)
        generateInsights(profile, parsedAnalysis?.score)
        setLoading(false)
        return
      }

      try {
        const { data: resumes } = await supabase
          .from('resume_analysis')
          .select('score, resume_name, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)

        const { count: roadmapCount } = await supabase
          .from('roadmaps')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)

        const { count: projectCount } = await supabase
          .from('project_recommendations')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)

        const { count: interviewCount } = await supabase
          .from('interview_sessions')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.id)

        const { data: latestInterviews } = await supabase
          .from('interview_sessions')
          .select('role, company, scores, created_at')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(1)

        const latestResume = resumes && resumes[0]
        const latestInterview = latestInterviews && latestInterviews[0]
        
        setStats({
          resumeScore: latestResume?.score || 0,
          resumeName: latestResume?.resume_name || 'No Resume Uploaded',
          roadmapsCount: roadmapCount || 0,
          interviewsCount: interviewCount || 0,
          projectsCount: projectCount || 0
        })

        const activeItems = []
        if (latestResume) {
          activeItems.push({
            id: 'r1',
            type: 'resume',
            icon: FileText,
            text: `Analyzed resume "${latestResume.resume_name}" (Score: ${latestResume.score})`,
            time: new Date(latestResume.created_at).toLocaleDateString(),
            color: 'text-blue-400'
          })
        }
        if (latestInterview) {
          activeItems.push({
            id: 'i1',
            type: 'interview',
            icon: Trophy, // We'll make sure Trophy is imported or we can use Award or Target. Let's see if Trophy or Target is imported. Let's use Target since it's imported.
            text: `Completed mock interview for ${latestInterview.role} (${latestInterview.company || 'General'}) with overall score ${latestInterview.scores?.overall || 0}/100`,
            time: new Date(latestInterview.created_at).toLocaleDateString(),
            color: 'text-emerald-400'
          })
        }
        setActivities(activeItems)
        generateInsights(profile, latestResume?.score)
      } catch (err) {
        console.error('Error fetching dashboard stats:', err)
      } finally {
        setLoading(false)
      }
    }

    if (user) {
      fetchDashboardData()
    }
  }, [user, profile, isDemo])



  const quickActions = [
    { label: 'AI Career Chat', href: '/chat', icon: MessageSquare, color: 'from-violet-500/20 to-fuchsia-500/10', border: 'border-violet-500/20', text: 'text-violet-400' },
    { label: 'Resume Analyzer', href: '/resume', icon: FileText, color: 'from-blue-500/20 to-indigo-500/10', border: 'border-blue-500/20', text: 'text-blue-400' },
    { label: 'Skill Gap Check', href: '/skill-gap', icon: BarChart3, color: 'from-emerald-500/20 to-teal-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400' },
    { label: 'Interview Prep', href: '/interview', icon: Award, color: 'from-rose-500/20 to-pink-500/10', border: 'border-rose-500/20', text: 'text-rose-400' },
    { label: 'Career Roadmap', href: '/roadmap', icon: Map, color: 'from-amber-500/20 to-orange-500/10', border: 'border-amber-500/20', text: 'text-amber-400' },
    { label: 'Project Ideas', href: '/projects', icon: Code, color: 'from-cyan-500/20 to-sky-500/10', border: 'border-cyan-500/20', text: 'text-cyan-400' },
  ]

  if (loading) {
    return <SkeletonDashboard />
  }

  const scoreColor = stats.resumeScore >= 80 ? '#10b981' : stats.resumeScore >= 60 ? '#f59e0b' : '#ef4444'
  const circumference = 2 * Math.PI * 40 // r=40

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Welcome Banner */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            Welcome Back, {profile?.name?.split(' ')[0] || 'User'}
            <Sparkles className="w-6 h-6 text-indigo-400 animate-pulse" />
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            {profile?.career_goal 
              ? <>Target Role: <span className="text-indigo-400 font-semibold">{profile.career_goal}</span></>
              : 'Set your target role in Profile Settings to unlock personalization.'}
          </p>
        </div>

        <Link
          to="/chat"
          className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white rounded-xl shadow-lg shadow-indigo-600/20 font-semibold text-sm transition-all duration-200 hover:scale-[1.02] active:scale-[0.98]"
        >
          <Zap className="w-4 h-4 fill-white" />
          Ask Career AI
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 stagger-children">
        
        {/* Resume Score */}
        <div className="p-5 border border-gray-800 bg-[#0a0f1d]/40 rounded-2xl flex items-center gap-4 hover:border-indigo-500/30 transition-all duration-200 hover:bg-[#0d1428]/60 group">
          <div className="w-12 h-12 rounded-xl bg-blue-500/10 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">ATS Score</p>
            <p className="text-xl font-bold text-white mt-0.5">
              {stats.resumeScore > 0 ? (
                <span style={{ color: scoreColor }}>{stats.resumeScore}<span className="text-xs text-gray-500">/100</span></span>
              ) : 'N/A'}
            </p>
          </div>
        </div>

        {/* Roadmaps */}
        <div className="p-5 border border-gray-800 bg-[#0a0f1d]/40 rounded-2xl flex items-center gap-4 hover:border-amber-500/30 transition-all duration-200 hover:bg-[#0d1428]/60 group">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 flex items-center justify-center text-amber-400 group-hover:scale-110 transition-transform">
            <Map className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Roadmaps</p>
            <p className="text-xl font-bold text-white mt-0.5">{stats.roadmapsCount}</p>
          </div>
        </div>

        {/* Interviews */}
        <div className="p-5 border border-gray-800 bg-[#0a0f1d]/40 rounded-2xl flex items-center gap-4 hover:border-rose-500/30 transition-all duration-200 hover:bg-[#0d1428]/60 group">
          <div className="w-12 h-12 rounded-xl bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Interviews</p>
            <p className="text-xl font-bold text-white mt-0.5">{stats.interviewsCount}</p>
          </div>
        </div>

        {/* Projects */}
        <div className="p-5 border border-gray-800 bg-[#0a0f1d]/40 rounded-2xl flex items-center gap-4 hover:border-cyan-500/30 transition-all duration-200 hover:bg-[#0d1428]/60 group">
          <div className="w-12 h-12 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition-transform">
            <Code className="w-6 h-6" />
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold text-gray-500 tracking-wider">Projects</p>
            <p className="text-xl font-bold text-white mt-0.5">{stats.projectsCount}</p>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div>
        <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
          <Zap className="w-3.5 h-3.5 text-indigo-400" />
          Quick Actions
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {quickActions.map((action) => {
            const Icon = action.icon
            return (
              <Link
                key={action.href}
                to={action.href}
                className={`p-4 border ${action.border} bg-gradient-to-br ${action.color} rounded-xl flex flex-col items-center gap-2 text-center hover:scale-[1.03] transition-all duration-200 group`}
              >
                <Icon className={`w-5 h-5 ${action.text}`} />
                <span className="text-[11px] font-semibold text-gray-300 group-hover:text-white transition-colors leading-tight">{action.label}</span>
              </Link>
            )
          })}
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Columns */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Resume ATS Panel */}
          <div className="p-6 border border-gray-800/80 bg-[#0a0f1d]/45 rounded-2xl space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-white">ATS Resume Analysis</h3>
                <p className="text-xs text-gray-500 mt-0.5">Scan and score your resume against job profiles</p>
              </div>
              <Link to="/resume" className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 transition-colors px-3 py-1.5 bg-indigo-950/40 hover:bg-indigo-950/80 rounded-lg border border-indigo-500/20">
                <Plus className="w-3.5 h-3.5" />
                Analyze
              </Link>
            </div>

            {stats.resumeScore > 0 ? (
              <div className="flex flex-col sm:flex-row items-center gap-6 p-5 bg-slate-950/40 border border-slate-900 rounded-xl">
                {/* Animated Radial Score */}
                <div className="relative w-28 h-28 flex items-center justify-center flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                    <circle cx="50" cy="50" r="40" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                    <circle 
                      cx="50" cy="50" r="40" 
                      stroke={scoreColor}
                      strokeWidth="8" fill="transparent"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference - (circumference * stats.resumeScore) / 100}
                      className="score-ring-animated"
                      style={{ transition: 'stroke-dashoffset 1s ease' }}
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-2xl font-extrabold text-white">{stats.resumeScore}</span>
                    <span className="text-xs text-gray-500 block -mt-1">/ 100</span>
                  </div>
                </div>

                <div className="flex-1 text-center sm:text-left space-y-2">
                  <p className="font-bold text-sm text-gray-200 truncate">{stats.resumeName}</p>
                  <div className="w-full bg-slate-900 rounded-full h-1.5">
                    <div 
                      className="h-1.5 rounded-full transition-all duration-1000"
                      style={{ width: `${stats.resumeScore}%`, backgroundColor: scoreColor }}
                    />
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {stats.resumeScore >= 80 
                      ? 'Excellent! Your resume is highly optimized for ATS systems.' 
                      : stats.resumeScore >= 60 
                      ? 'Good foundation. Add quantified achievements and key technical skills.' 
                      : 'Needs improvement. Missing key ATS keywords and structured sections.'}
                  </p>
                  <Link to="/resume" className="inline-flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold pt-1">
                    View full report <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center p-8 bg-[#04060c] border border-dashed border-gray-800 rounded-2xl text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-blue-500/10 flex items-center justify-center">
                  <FileText className="w-7 h-7 text-gray-600" />
                </div>
                <div>
                  <p className="font-bold text-sm text-gray-300">No Resume Scanned Yet</p>
                  <p className="text-xs text-gray-500 mt-1 max-w-sm">
                    Upload your PDF resume to receive ATS score, keyword suggestions, and formatting tips.
                  </p>
                </div>
                <Link 
                  to="/resume" 
                  className="px-5 py-2 bg-indigo-600/20 hover:bg-indigo-600/40 text-indigo-300 text-xs font-semibold rounded-xl border border-indigo-500/30 transition-colors flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Upload Resume
                </Link>
              </div>
            )}
          </div>

          {/* Skills Inventory */}
          <div className="p-6 border border-gray-800/80 bg-[#0a0f1d]/45 rounded-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-lg text-white">Skills Inventory</h3>
                <p className="text-xs text-gray-500 mt-0.5">Skills from your profile and resume uploads</p>
              </div>
              {profile?.skills?.length > 0 && (
                <Link to="/profile" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
                  Edit <ChevronRight className="w-3 h-3" />
                </Link>
              )}
            </div>
            
            {profile?.skills && profile.skills.length > 0 ? (
              <div className="flex flex-wrap gap-2 pt-1 stagger-children">
                {profile.skills.map((skill) => (
                  <span 
                    key={skill} 
                    className="px-3 py-1.5 bg-[#0e162f] border border-indigo-500/20 text-indigo-300 rounded-xl text-xs font-semibold hover:border-indigo-500/40 hover:bg-indigo-950/40 transition-all cursor-default"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-8 text-center space-y-3 border border-dashed border-gray-800 rounded-xl">
                <Target className="w-8 h-8 text-gray-700" />
                <div>
                  <p className="text-sm text-gray-400 font-semibold">No skills listed yet</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Add skills manually or upload a resume to extract them automatically.
                  </p>
                </div>
                <Link to="/profile" className="text-xs font-bold text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition-colors">
                  Add Skills in Settings <ChevronRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          
          {/* AI Insights Panel */}
          <div className="p-6 border border-gray-800/80 bg-gradient-to-br from-[#0e1227] to-[#0a0f1d] rounded-2xl space-y-4">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-lg text-white">AI Insights</h3>
            </div>
            
            <div className="space-y-3">
              {insights.map((insight) => (
                <div key={insight.id} className="p-4 bg-slate-950/60 border border-gray-800/80 rounded-xl space-y-2 hover:border-indigo-500/20 transition-all">
                  <p className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                    <Zap className="w-3.5 h-3.5 fill-indigo-400 text-indigo-400" />
                    {insight.title}
                  </p>
                  <p className="text-[11px] text-gray-400 leading-relaxed">{insight.text}</p>
                  {insight.link && (
                    <Link to={insight.link} className="inline-flex items-center gap-1 text-[10px] font-bold text-indigo-400 hover:text-indigo-300 transition-colors mt-1">
                      {insight.linkText} <ArrowRight className="w-3 h-3" />
                    </Link>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Recent Activities */}
          <div className="p-6 border border-gray-800/80 bg-[#0a0f1d]/45 rounded-2xl space-y-4">
            <div className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              <h3 className="font-bold text-lg text-white">Recent Activity</h3>
            </div>

            {activities.length > 0 ? (
              <div className="space-y-3">
                {activities.map((act) => {
                  const Icon = act.icon
                  return (
                    <div key={act.id} className="flex items-start gap-3 text-xs border-b border-gray-800/40 pb-3 last:border-0 last:pb-0">
                      <div className={`w-7 h-7 rounded-lg bg-gray-800/60 flex items-center justify-center flex-shrink-0 ${act.color}`}>
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-gray-300 leading-normal truncate">{act.text}</p>
                        <span className="text-[10px] text-gray-500 flex items-center gap-1 mt-0.5">
                          <Clock className="w-3 h-3" />
                          {act.time}
                        </span>
                      </div>
                    </div>
                  )
                })}
              </div>
            ) : (
              <div className="text-center py-6">
                <Activity className="w-8 h-8 text-gray-700 mx-auto mb-2" />
                <p className="text-xs text-gray-500">No recent activity. Try uploading your resume or chatting with AI!</p>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  )
}

export default Dashboard
