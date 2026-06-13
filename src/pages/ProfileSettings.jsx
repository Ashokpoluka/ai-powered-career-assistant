import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { isGeminiConfigured } from '../services/geminiService'
import { 
  Settings, 
  User, 
  Briefcase, 
  Plus, 
  X, 
  Key, 
  Database,
  Save,
  AlertTriangle,
  CheckCircle
} from 'lucide-react'

export const ProfileSettings = () => {
  const { profile, updateProfile, isDemo, toggleDemoMode } = useAuth()
  const { showToast } = useToast()

  const [name, setName] = useState('')
  const [goal, setGoal] = useState('')
  const [skills, setSkills] = useState([])
  const [skillInput, setSkillInput] = useState('')
  const [geminiKey, setGeminiKey] = useState('')
  const [saving, setSaving] = useState(false)

  // Sync profile details
  useEffect(() => {
    if (profile) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setName(profile.name || '')
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setGoal(profile.career_goal || '')
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSkills(profile.skills || [])
    }
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGeminiKey(localStorage.getItem('user_gemini_api_key') || '')
  }, [profile])

  const handleAddSkill = (e) => {
    e.preventDefault()
    const cleaned = skillInput.trim()
    if (cleaned && !skills.includes(cleaned)) {
      setSkills([...skills, cleaned])
      setSkillInput('')
    }
  }

  const handleRemoveSkill = (skillToRemove) => {
    setSkills(skills.filter(s => s !== skillToRemove))
  }

  const handleSaveProfile = async () => {
    setSaving(true)
    const { error } = await updateProfile({
      name,
      career_goal: goal,
      skills
    })
    setSaving(false)

    if (error) {
      showToast('Failed to update profile: ' + error.message, 'error')
    } else {
      showToast('Profile updated successfully!', 'success')
    }
  }

  const handleSaveApiKey = () => {
    if (geminiKey.trim()) {
      localStorage.setItem('user_gemini_api_key', geminiKey.trim())
      showToast('Custom Gemini API key saved locally!', 'success')
    } else {
      localStorage.removeItem('user_gemini_api_key')
      showToast('Custom Gemini API key cleared. Using env defaults.', 'info')
    }
  }

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          Profile Settings
          <Settings className="w-8 h-8 text-indigo-400" />
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Manage your personal details, career objectives, current skillsets, and local system integration keys.
        </p>
      </div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Columns - Form Details */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Profile details */}
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <User className="w-4.5 h-4.5 text-indigo-400" />
              General Details
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Name */}
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Full Name</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none"
                  placeholder="Your Name"
                />
              </div>

              {/* Career Goal */}
              <div className="space-y-1">
                <label className="text-xs text-gray-400">Target Role Goal</label>
                <input
                  type="text"
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none"
                  placeholder="e.g. Java Developer, AI Engineer"
                />
              </div>

            </div>

            {/* Save profile */}
            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSaveProfile}
                disabled={saving}
                className="py-2.5 px-5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 flex items-center gap-1.5 transition-colors"
              >
                {saving ? (
                  <div className="w-4 h-4 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Details
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Skills Management */}
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Briefcase className="w-4.5 h-4.5 text-indigo-400" />
              Technical Skill Tags
            </h3>
            <p className="text-xs text-gray-400 -mt-3">
              Add programming languages, frameworks, or databases you are proficient in to compare them during Skill Gap checks.
            </p>

            {/* Add tag form */}
            <form onSubmit={handleAddSkill} className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="e.g. Node.js, TypeScript, Kubernetes"
                className="flex-1 bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
              <button
                type="submit"
                className="p-2 bg-[#0e162f] border border-indigo-500/20 text-indigo-300 hover:bg-indigo-950 rounded-xl transition-colors flex items-center justify-center"
              >
                <Plus className="w-5 h-5" />
              </button>
            </form>

            {/* Render tags */}
            <div className="flex flex-wrap gap-2 pt-2">
              {skills.map(s => (
                <span 
                  key={s} 
                  className="px-3 py-1.5 bg-[#0e162f] border border-indigo-500/15 text-indigo-300 rounded-xl text-xs font-semibold flex items-center gap-1.5"
                >
                  {s}
                  <button 
                    onClick={() => handleRemoveSkill(s)} 
                    className="p-0.5 hover:bg-white/10 rounded transition-colors text-gray-400 hover:text-white"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </span>
              ))}
              {skills.length === 0 && (
                <p className="text-xs text-gray-500 italic">No skills added. Write one above and press enter.</p>
              )}
            </div>

            <div className="pt-2 flex justify-end">
              <button
                onClick={handleSaveProfile}
                className="py-2 px-4 bg-slate-900 border border-gray-800 text-gray-300 hover:bg-slate-800 text-xs font-semibold rounded-xl flex items-center gap-1.5"
              >
                Update Skill Stack
              </button>
            </div>
          </div>

        </div>

        {/* Right Column - Integrations Keys */}
        <div className="space-y-6">
          
          {/* Supabase status toggle */}
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Database className="w-4.5 h-4.5 text-indigo-400" />
              Database Engine
            </h3>
            
            <div className="space-y-2 text-xs text-gray-400">
              <div className="flex justify-between items-center bg-slate-950/60 p-3 rounded-xl border border-gray-900">
                <span>Database Mode:</span>
                <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                  isDemo ? 'bg-indigo-950 border border-indigo-500/20 text-indigo-300' : 'bg-emerald-950 border border-emerald-500/20 text-emerald-300'
                }`}>
                  {isDemo ? 'Local Demo' : 'Live Supabase'}
                </span>
              </div>
              
              <p className="text-[10px] leading-relaxed">
                In **Local Demo Mode**, the application uses local storage profiles and mocks AI logic queries. Switch to **Live Supabase** if you have configured env keys.
              </p>
            </div>

            <button
              onClick={toggleDemoMode}
              className="w-full py-2 bg-[#0e172e] border border-indigo-500/20 hover:bg-indigo-950 text-indigo-300 rounded-xl text-xs font-semibold transition-colors"
            >
              {isDemo ? 'Configure Live Connection' : 'Toggle Local Offline Demo'}
            </button>
          </div>

          {/* Gemini local API Key config */}
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-4">
            <h3 className="font-bold text-sm text-white flex items-center gap-2">
              <Key className="w-4.5 h-4.5 text-indigo-400" />
              Google Gemini API Key
            </h3>

            {/* Current Status */}
            <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-xs font-semibold ${
              isGeminiConfigured()
                ? 'bg-emerald-950/30 border-emerald-500/20 text-emerald-300'
                : 'bg-amber-950/30 border-amber-500/20 text-amber-300'
            }`}>
              {isGeminiConfigured()
                ? <CheckCircle className="w-3.5 h-3.5" />
                : <AlertTriangle className="w-3.5 h-3.5" />
              }
              {isGeminiConfigured() ? 'Gemini AI is active and live' : 'AI running in demo/mock mode'}
            </div>

            {/* Invalid Key Warning */}
            {!isGeminiConfigured() && (
              <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-xl space-y-1">
                <p className="text-[10px] text-amber-300 font-bold flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Invalid or Missing API Key
                </p>
                <p className="text-[10px] text-gray-400 leading-relaxed">
                  Valid Gemini keys start with <code className="text-amber-300">AIzaSy...</code> or <code className="text-amber-300">AQ...</code>. Get a free key at{' '}
                  <a
                    href="https://aistudio.google.com/app/apikey"
                    target="_blank"
                    rel="noreferrer"
                    className="text-amber-400 underline hover:text-amber-200"
                  >
                    aistudio.google.com
                  </a>
                </p>
              </div>
            )}

            <div className="space-y-2 text-xs">
              <p className="text-[10px] text-gray-400 leading-relaxed">
                Configure your own Gemini API key. It will be stored in your local browser storage and used for direct API requests.
              </p>
              
              <input
                type="password"
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="AIzaSy... or AQ..."
                className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2 px-3 text-xs text-white outline-none"
              />
            </div>

            <button
              onClick={handleSaveApiKey}
              className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-colors"
            >
              Save Key Locally
            </button>
          </div>

        </div>

      </div>

    </div>
  )
}

export default ProfileSettings
