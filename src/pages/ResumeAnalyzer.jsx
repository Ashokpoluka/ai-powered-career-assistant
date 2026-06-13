import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { parsePdfText } from '../utils/pdfParser'
import { geminiService } from '../services/geminiService'
import { supabase } from '../services/supabaseClient'
import { 
  Sparkles, 
  CheckCircle2, 
  XCircle, 
  FileText, 
  TrendingUp, 
  Lightbulb,
  Award,
  Zap,
  Info,
  UploadCloud,
  RefreshCw,
  AlertTriangle
} from 'lucide-react'

// Score color helper
const getScoreColor = (score) => {
  if (score >= 80) return { color: '#10b981', label: 'Excellent', bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400' }
  if (score >= 65) return { color: '#f59e0b', label: 'Good', bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400' }
  if (score >= 50) return { color: '#f97316', label: 'Fair', bg: 'bg-orange-500/10', border: 'border-orange-500/20', text: 'text-orange-400' }
  return { color: '#ef4444', label: 'Needs Work', bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400' }
}

export const ResumeAnalyzer = () => {
  const { user, isDemo, refreshProfile } = useAuth()
  const { showToast } = useToast()

  const [file, setFile] = useState(null)
  const [dragOver, setDragOver] = useState(false)
  const [parsing, setParsing] = useState(false)
  const [analyzing, setAnalyzing] = useState(false)
  const [results, setResults] = useState(null)
  const [errorMsg, setErrorMsg] = useState('')

  const processFile = (selected) => {
    if (selected && selected.type === 'application/pdf') {
      if (selected.size > 5 * 1024 * 1024) {
        showToast('PDF file must be under 5MB.', 'error')
        setErrorMsg('File size exceeds 5MB limit.')
        return
      }
      setFile(selected)
      setErrorMsg('')
      setResults(null)
    } else {
      showToast('Only PDF files are supported.', 'error')
      setErrorMsg('Please select a valid PDF file.')
    }
  }

  const handleFileChange = (e) => {
    processFile(e.target.files[0])
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    processFile(e.dataTransfer.files[0])
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => setDragOver(false)

  const handleUploadAndAnalyze = async () => {
    if (!file) {
      showToast('Please upload a PDF file first.', 'warning')
      return
    }

    try {
      setParsing(true)
      setErrorMsg('')
      setResults(null)

      const extractedText = await parsePdfText(file)
      setParsing(false)

      setAnalyzing(true)
      const analysis = await geminiService.analyzeResume(extractedText, file.name)
      setAnalyzing(false)

      setResults(analysis)
      showToast('Resume analyzed successfully!', 'success')

      if (isDemo) {
        localStorage.setItem('demo_resume_analysis', JSON.stringify({
          score: analysis.score,
          resume_name: file.name,
          analysis
        }))
        const storedProf = localStorage.getItem('mock_user_profile')
        if (storedProf) {
          const parsed = JSON.parse(storedProf)
          const mergedSkills = Array.from(new Set([...parsed.skills, ...analysis.strengths.slice(0, 3).map(s => s.split(' ')[0])]))
          parsed.skills = mergedSkills
          localStorage.setItem('mock_user_profile', JSON.stringify(parsed))
          refreshProfile()
        }
      } else {
        const { error } = await supabase.from('resume_analysis').insert({
          user_id: user.id,
          resume_name: file.name,
          score: analysis.score,
          analysis: analysis
        })
        if (error) {
          console.error('Failed to save resume analysis:', error)
          showToast('Analysis complete, but could not persist to database.', 'warning')
        }
        
        const { data: prof } = await supabase.from('profiles').select('skills').eq('id', user.id).single()
        if (prof) {
          const updatedSkills = Array.from(new Set([...(prof.skills || []), ...(analysis.strengths.slice(0, 3).map(s => s.split(' ')[0]))]))
          await supabase.from('profiles').update({ skills: updatedSkills }).eq('id', user.id)
          refreshProfile()
        }
      }
    } catch (err) {
      console.error(err)
      setParsing(false)
      setAnalyzing(false)
      setErrorMsg(err.message || 'An error occurred during resume analysis.')
      showToast('Resume analysis failed.', 'error')
    }
  }

  const isLoading = parsing || analyzing
  const scoreInfo = results ? getScoreColor(results.score) : null
  const circumference = 2 * Math.PI * 46

  return (
    <div className="space-y-8 animate-fade-in">
      
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
          AI Resume Analyzer
          <FileText className="w-8 h-8 text-indigo-400" />
        </h1>
        <p className="text-gray-400 text-sm mt-1">
          Upload your resume in PDF format to receive ATS optimization feedback, scores, and skill analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Upload Column */}
        <div className="lg:col-span-1 space-y-5">
          <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5">
            <h3 className="font-bold text-sm text-white">Upload Resume</h3>
            
            {/* Drop Zone */}
            <div
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              className={`border-2 border-dashed rounded-2xl p-7 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 relative ${
                dragOver 
                  ? 'border-indigo-500 bg-indigo-500/5 scale-[1.01]' 
                  : file 
                  ? 'border-emerald-500/40 bg-emerald-500/5' 
                  : 'border-gray-800 hover:border-indigo-500/50 hover:bg-indigo-500/5'
              }`}
            >
              <input 
                type="file" 
                accept=".pdf" 
                onChange={handleFileChange}
                className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" 
              />
              
              {file ? (
                <>
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-3">
                    <FileText className="w-6 h-6 text-emerald-400" />
                  </div>
                  <p className="text-xs font-bold text-emerald-300 truncate max-w-[180px]">{file.name}</p>
                  <p className="text-[10px] text-gray-500 mt-1">{(file.size / 1024).toFixed(1)} KB • PDF</p>
                  <p className="text-[10px] text-gray-600 mt-2">Click to change file</p>
                </>
              ) : (
                <>
                  <div className="w-12 h-12 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-3">
                    <UploadCloud className="w-6 h-6 text-indigo-400" />
                  </div>
                  <p className="text-xs font-semibold text-gray-200">Drag & drop your PDF</p>
                  <p className="text-[10px] text-gray-500 mt-1">or click to browse files</p>
                  <p className="text-[10px] text-gray-600 mt-2">PDF only • Max 5MB</p>
                </>
              )}
            </div>

            {errorMsg && (
              <div className="flex items-start gap-2 p-3 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                <AlertTriangle className="w-4 h-4 text-rose-400 flex-shrink-0 mt-0.5" />
                <p className="text-xs text-rose-400">{errorMsg}</p>
              </div>
            )}

            {/* Progress State */}
            {isLoading ? (
              <div className="space-y-3 p-4 bg-slate-950/40 border border-gray-900 rounded-xl">
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                  <p className="text-xs font-semibold text-indigo-300">
                    {parsing ? 'Parsing PDF text...' : 'AI analyzing resume...'}
                  </p>
                </div>
                <div className="h-1.5 bg-gray-800 rounded-full overflow-hidden">
                  <div className={`h-full bg-gradient-to-r from-indigo-600 to-violet-500 rounded-full transition-all duration-[2000ms] ${parsing ? 'w-1/3' : 'w-5/6'}`} />
                </div>
                <p className="text-[10px] text-gray-500">
                  {parsing ? 'Extracting text content from your PDF...' : 'Evaluating ATS compatibility, skills, and format...'}
                </p>
              </div>
            ) : (
              <button
                onClick={handleUploadAndAnalyze}
                disabled={!file}
                className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 text-white rounded-xl font-semibold text-xs shadow-lg shadow-indigo-600/20 disabled:shadow-none transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
              >
                <Sparkles className="w-4 h-4" />
                Analyze with AI
              </button>
            )}
          </div>

          {/* Info card */}
          <div className="p-4 border border-indigo-500/10 bg-indigo-950/20 rounded-xl flex items-start gap-3">
            <Info className="w-4.5 h-4.5 text-indigo-400 flex-shrink-0 mt-0.5" />
            <div className="text-[11px] text-gray-400 leading-relaxed space-y-1">
              <p className="font-bold text-gray-200 text-xs">How it works:</p>
              <p>Your PDF is parsed locally, then sent to Google Gemini AI for analysis. The AI evaluates ATS compatibility, keyword coverage, and formatting quality.</p>
            </div>
          </div>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-2">
          {results ? (
            <div className="space-y-5 animate-fade-in">
              
              {/* Score Banner */}
              <div className={`p-6 border ${scoreInfo.border} ${scoreInfo.bg} rounded-2xl flex flex-col sm:flex-row items-center gap-6`}>
                
                {/* Animated Score Ring */}
                <div className="relative w-32 h-32 flex items-center justify-center flex-shrink-0">
                  <svg className="w-full h-full transform -rotate-90" viewBox="0 0 112 112">
                    <circle cx="56" cy="56" r="46" stroke="#1e293b" strokeWidth="8" fill="transparent" />
                    <circle 
                      cx="56" cy="56" r="46"
                      stroke={scoreInfo.color}
                      strokeWidth="8" fill="transparent"
                      strokeLinecap="round"
                      strokeDasharray={circumference}
                      strokeDashoffset={circumference - (circumference * results.score) / 100}
                      className="score-ring-animated"
                    />
                  </svg>
                  <div className="absolute text-center">
                    <span className="text-3xl font-extrabold text-white">{results.score}</span>
                    <span className="text-xs text-gray-500 block -mt-1">/ 100</span>
                  </div>
                </div>

                <div className="flex-grow text-center sm:text-left space-y-2">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                    <h3 className="font-extrabold text-lg text-white">ATS Quality Score</h3>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${scoreInfo.border} ${scoreInfo.bg} ${scoreInfo.text} self-center sm:self-auto`}>
                      {scoreInfo.label}
                    </span>
                  </div>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    {results.atsFeedback}
                  </p>
                  <button
                    onClick={() => setResults(null)}
                    className="inline-flex items-center gap-1.5 text-xs text-gray-500 hover:text-gray-300 transition-colors pt-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Re-analyze another resume
                  </button>
                </div>
              </div>

              {/* Strengths & Gaps Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Strengths */}
                <div className="p-5 border border-emerald-500/15 bg-emerald-500/5 rounded-2xl space-y-3">
                  <h4 className="font-bold text-xs text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4" />
                    Key Strengths Identified
                  </h4>
                  <ul className="space-y-2">
                    {results.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs text-gray-300 leading-relaxed flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full mt-1.5 flex-shrink-0" />
                        {str}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Missing Skills */}
                <div className="p-5 border border-rose-500/15 bg-rose-500/5 rounded-2xl space-y-3">
                  <h4 className="font-bold text-xs text-rose-400 flex items-center gap-1.5">
                    <XCircle className="w-4 h-4" />
                    Keyword Gaps Detected
                  </h4>
                  <ul className="space-y-2">
                    {results.missingSkills.map((sk, idx) => (
                      <li key={idx} className="text-xs text-gray-300 leading-relaxed flex items-start gap-2">
                        <span className="w-1.5 h-1.5 bg-rose-400 rounded-full mt-1.5 flex-shrink-0" />
                        {sk}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Suggestions */}
              <div className="p-5 border border-gray-800/80 bg-[#0a0f1d]/30 rounded-2xl space-y-4">
                <h4 className="font-bold text-xs text-indigo-400 flex items-center gap-1.5">
                  <Lightbulb className="w-4 h-4" />
                  Content & Format Improvements
                </h4>
                <div className="space-y-2">
                  {results.suggestions.map((sug, idx) => (
                    <div key={idx} className="p-3 bg-[#03060d] border border-gray-900 rounded-xl flex items-start gap-3">
                      <span className="w-5 h-5 rounded-full bg-indigo-500/20 text-indigo-400 text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">{idx + 1}</span>
                      <p className="text-xs text-gray-300 leading-relaxed">{sug}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Projects & Certs Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                
                {/* Suggested Projects */}
                <div className="p-5 border border-gray-800/80 bg-[#0a0f1d]/30 rounded-2xl space-y-4">
                  <h4 className="font-bold text-xs text-indigo-400 flex items-center gap-1.5">
                    <TrendingUp className="w-4 h-4" />
                    Projects to Add
                  </h4>
                  <div className="space-y-3">
                    {results.projects?.map((p, idx) => (
                      <div key={idx} className="p-3 bg-[#03060d] border border-gray-900 rounded-xl space-y-1.5">
                        <p className="font-semibold text-xs text-gray-200">{p.title}</p>
                        <p className="text-[10px] text-indigo-400 font-bold">{p.tech}</p>
                        <p className="text-[10px] text-gray-400 leading-relaxed">{p.description}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recommended Certifications */}
                <div className="p-5 border border-gray-800/80 bg-[#0a0f1d]/30 rounded-2xl space-y-4">
                  <h4 className="font-bold text-xs text-indigo-400 flex items-center gap-1.5">
                    <Award className="w-4 h-4" />
                    Suggested Certifications
                  </h4>
                  <div className="space-y-2">
                    {results.certifications.map((c, idx) => (
                      <div key={idx} className="p-3 bg-[#03060d] border border-gray-900 rounded-xl flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" />
                        <p className="text-xs text-gray-300">{c}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-full min-h-[400px] border border-dashed border-gray-800 bg-[#0a0f1d]/20 rounded-2xl flex flex-col items-center justify-center text-center p-10 space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                <FileText className="w-8 h-8 text-gray-600" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-gray-400">Analysis Results Pending</h3>
                <p className="text-xs text-gray-500 mt-2 max-w-sm leading-relaxed">
                  Upload your resume PDF on the left panel and click <strong className="text-gray-400">"Analyze with AI"</strong> to trigger the Google Gemini review engine.
                </p>
              </div>
              <div className="flex items-center gap-3 pt-2">
                {['ATS Score', 'Skill Gaps', 'Suggestions', 'Projects'].map(tag => (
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

export default ResumeAnalyzer
