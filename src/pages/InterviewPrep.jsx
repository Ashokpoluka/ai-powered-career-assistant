import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { geminiService } from '../services/geminiService'
import { supabase } from '../services/supabaseClient'
import { 
  Award, 
  Sparkles, 
  ChevronDown, 
  ChevronUp, 
  Building2, 
  Briefcase, 
  Info,
  CheckCircle,
  RotateCcw,
  Target,
  Zap,
  Timer,
  Brain,
  BookOpen,
  Download,
  ChevronRight,
  CheckCircle2,
  XCircle,
  AlertCircle,
  UserCheck,
  Trophy,
  FileText,
  HelpCircle,
  ArrowRight
} from 'lucide-react'

const difficultyConfig = {
  Hard:   { bg: 'bg-rose-500/10', border: 'border-rose-500/20', text: 'text-rose-400' },
  Medium: { bg: 'bg-amber-500/10', border: 'border-amber-500/20', text: 'text-amber-400' },
  Easy:   { bg: 'bg-emerald-500/10', border: 'border-emerald-500/20', text: 'text-emerald-400' }
}

const categoryConfig = {
  Technical:        { color: 'text-blue-400', bg: 'bg-blue-500/10', border: 'border-blue-500/20' },
  HR:               { color: 'text-violet-400', bg: 'bg-violet-500/10', border: 'border-violet-500/20' },
  Aptitude:         { color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/20' },
  'Company-Specific': { color: 'text-cyan-400', bg: 'bg-cyan-500/10', border: 'border-cyan-500/20' },
  General:          { color: 'text-gray-400', bg: 'bg-gray-500/10', border: 'border-gray-500/20' }
}

export const InterviewPrep = () => {
  const { user, isDemo } = useAuth()
  const { showToast } = useToast()

  // App Level States
  const [activeMode, setActiveMode] = useState('mock') // 'mock' | 'trainer'

  // Common Selection Configuration
  const [role, setRole] = useState('')
  const [company, setCompany] = useState('')
  
  const roles = [
    'Software Engineer',
    'Java Developer',
    'Full Stack Developer',
    'Frontend Developer',
    'Backend Developer',
    'Data Analyst',
    'AI Engineer',
    'DevOps Engineer'
  ]

  const companies = [
    'TCS', 'Infosys', 'Wipro', 'Accenture', 'Cognizant', 'Capgemini',
    'HCL', 'Tech Mahindra', 'IBM', 'Google', 'Microsoft', 'Amazon'
  ]

  // ==========================================
  // AI MOCK INTERVIEW STATE
  // ==========================================
  const [mockStep, setMockStep] = useState('config') // 'config' | 'interview' | 'result'
  const [mockLoading, setMockLoading] = useState(false)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [answerText, setAnswerText] = useState('')
  const [history, setHistory] = useState([]) // Array of { question, category, answer, evaluation, tips }
  const [showTips, setShowTips] = useState(false)
  const [evalLoading, setEvalLoading] = useState(false)
  const [currentQuestionEval, setCurrentQuestionEval] = useState(null)
  
  // Timer State
  const [timeElapsed, setTimeElapsed] = useState(0)
  const [timerActive, setTimerActive] = useState(false)
  const timerRef = useRef(null)

  // Report States
  const [overallScores, setOverallScores] = useState(null)
  const [weakAreaPlan, setWeakAreaPlan] = useState(null)
  const [savingSession, setSavingSession] = useState(false)

  // ==========================================
  // QUESTION TRAINER STATE
  // ==========================================
  const [trainerCategory, setTrainerCategory] = useState('technical') // 'technical' | 'hr' | 'aptitude'
  const [selectedTopic, setSelectedTopic] = useState('DSA')
  const [trainerLoading, setTrainerLoading] = useState(false)
  const [trainerQuestion, setTrainerQuestion] = useState(null)
  const [trainerAnswerText, setTrainerAnswerText] = useState('')
  const [trainerEval, setTrainerEval] = useState(null)
  const [trainerEvalLoading, setTrainerEvalLoading] = useState(false)
  const [starGuidance, setStarGuidance] = useState(null)
  const [starLoading, setStarLoading] = useState(false)
  const [selectedAptitudeOption, setSelectedAptitudeOption] = useState('')
  const [aptitudeSubmitted, setAptitudeSubmitted] = useState(false)

  // Trainer lists
  const technicalTopics = ['DSA', 'Java', 'DBMS', 'OS', 'CN', 'OOPs', 'React', 'SQL', 'Full Stack']
  const hrCompanies = ['TCS', 'Infosys', 'Wipro', 'Cognizant', 'Accenture', 'IBM', 'Capgemini']
  const aptitudeTopics = ['Quantitative', 'Logical', 'Verbal', 'Time & Work', 'Probability']

  // Update default selected topic when category changes
  useEffect(() => {
    if (trainerCategory === 'technical') {
      setSelectedTopic('DSA')
    } else if (trainerCategory === 'hr') {
      setSelectedTopic('TCS')
    } else {
      setSelectedTopic('Quantitative')
    }
    setTrainerQuestion(null)
    setTrainerAnswerText('')
    setTrainerEval(null)
    setStarGuidance(null)
    setSelectedAptitudeOption('')
    setAptitudeSubmitted(false)
  }, [trainerCategory])

  // Timer Effect
  useEffect(() => {
    if (timerActive) {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1)
      }, 1000)
    } else {
      clearInterval(timerRef.current)
    }
    return () => clearInterval(timerRef.current)
  }, [timerActive])

  const formatTime = (secs) => {
    const mins = Math.floor(secs / 60)
    const remainingSecs = secs % 60
    return `${mins.toString().padStart(2, '0')}:${remainingSecs.toString().padStart(2, '0')}`
  }

  // ==========================================
  // MOCK INTERVIEW FLOW FUNCTIONS
  // ==========================================
  const startMockInterview = async () => {
    if (!role) {
      showToast('Please select a target role to start.', 'warning')
      return
    }
    setMockLoading(true)
    setHistory([])
    setAnswerText('')
    setCurrentQuestionEval(null)
    setShowTips(false)
    setTimeElapsed(0)
    
    try {
      const firstQ = await geminiService.generateMockInterviewQuestion(role, company, [], null)
      setCurrentQuestion(firstQ)
      setMockStep('interview')
      setTimerActive(true)
      showToast('Mock interview session started!', 'success')
    } catch (err) {
      console.error(err)
      showToast('Failed to start mock interview.', 'error')
    } finally {
      setMockLoading(false)
    }
  }

  const handleMockAnswerSubmit = async () => {
    if (!answerText.trim()) {
      showToast('Please enter an answer before submitting.', 'warning')
      return
    }
    setEvalLoading(true)
    setTimerActive(false)
    try {
      const evaluation = await geminiService.evaluateInterviewAnswer(
        currentQuestion.question,
        answerText,
        'Medium'
      )
      setCurrentQuestionEval(evaluation)
      showToast('Answer submitted and evaluated!', 'success')
    } catch (err) {
      console.error(err)
      showToast('Failed to evaluate answer.', 'error')
    } finally {
      setEvalLoading(false)
    }
  }

  const handleNextMockQuestion = async () => {
    setMockLoading(true)
    const updatedHistory = [
      ...history,
      {
        questionNumber: currentQuestion.questionNumber,
        category: currentQuestion.category,
        question: currentQuestion.question,
        answer: answerText,
        evaluation: currentQuestionEval,
        tips: currentQuestion.tips
      }
    ]
    setHistory(updatedHistory)
    setAnswerText('')
    setCurrentQuestionEval(null)
    setShowTips(false)
    setTimeElapsed(0)

    try {
      if (updatedHistory.length >= 5) {
        // Conclude interview and compute scores
        await compileMockInterviewResult(updatedHistory)
      } else {
        const nextQ = await geminiService.generateMockInterviewQuestion(
          role,
          company,
          updatedHistory,
          currentQuestionEval
        )
        setCurrentQuestion(nextQ)
        setTimerActive(true)
      }
    } catch (err) {
      console.error(err)
      showToast('Failed to generate next question.', 'error')
    } finally {
      setMockLoading(false)
    }
  }

  const compileMockInterviewResult = async (finalHistory) => {
    setMockStep('result')
    setMockLoading(true)
    try {
      // Fetch weak areas roadmap
      const plan = await geminiService.generateWeakAreaPlan(finalHistory)
      setWeakAreaPlan(plan)

      // Calculate categories scores
      let techSum = 0, techCount = 0
      let hrSum = 0, hrCount = 0
      let aptSum = 0, aptCount = 0
      let commSum = 0
      let confSum = 0
      let overallSum = 0

      finalHistory.forEach(item => {
        const scoreObj = item.evaluation || {}
        overallSum += scoreObj.score || 0
        commSum += scoreObj.communication || 0
        confSum += scoreObj.confidence || 0

        if (item.category === 'Technical' || item.category === 'System Design') {
          techSum += scoreObj.technical || 0
          techCount++
        } else if (item.category === 'HR' || item.category === 'Company-Specific') {
          hrSum += scoreObj.technical || scoreObj.score || 0
          hrCount++
        } else if (item.category === 'Aptitude') {
          aptSum += scoreObj.problemSolving || scoreObj.score || 0
          aptCount++
        }
      })

      const size = finalHistory.length
      const scores = {
        Overall: Math.round((overallSum / size) * 10) / 10,
        Communication: Math.round((commSum / size) * 10) / 10,
        Confidence: Math.round((confSum / size) * 10) / 10,
        Technical: techCount > 0 ? Math.round((techSum / techCount) * 10) / 10 : 7.5,
        HR: hrCount > 0 ? Math.round((hrSum / hrCount) * 10) / 10 : 8.0,
        Aptitude: aptCount > 0 ? Math.round((aptSum / aptCount) * 10) / 10 : 7.0
      }
      setOverallScores(scores)

      // Save session results to database if not in demo mode
      await saveInterviewSession(scores, plan, finalHistory)
    } catch (err) {
      console.error(err)
      showToast('Error finalizing mock interview details.', 'error')
    } finally {
      setMockLoading(false)
    }
  }

  const saveInterviewSession = async (finalScores, planData, finalHistory) => {
    if (isDemo || !user) {
      localStorage.setItem('demo_interview_session', JSON.stringify({
        role,
        company: company || 'General',
        history: finalHistory,
        scores: finalScores,
        weak_areas: planData,
        created_at: new Date().toISOString()
      }))
      return
    }
    
    setSavingSession(true)
    try {
      const { error } = await supabase.from('interview_sessions').insert([{
        user_id: user.id,
        role,
        company: company || 'General',
        history: finalHistory,
        scores: finalScores,
        weak_areas: planData
      }])
      if (error) throw error
      showToast('Session saved to database successfully!', 'success')
    } catch (err) {
      console.error(err)
      showToast('Could not save session to profile database.', 'warning')
    } finally {
      setSavingSession(false)
    }
  }

  // ==========================================
  // QUESTION TRAINER FUNCTIONS
  // ==========================================
  const handleFetchTrainerQuestion = async () => {
    setTrainerLoading(true)
    setTrainerQuestion(null)
    setTrainerAnswerText('')
    setTrainerEval(null)
    setStarGuidance(null)
    setSelectedAptitudeOption('')
    setAptitudeSubmitted(false)

    try {
      if (trainerCategory === 'technical') {
        const questionsList = await geminiService.generateInterviewQuestions(role || 'Software Engineer', company)
        // filter or pick one question
        const technicalQ = questionsList.find(q => q.category === 'Technical') || questionsList[0]
        setTrainerQuestion({
          question: technicalQ.question,
          category: 'Technical',
          difficulty: technicalQ.difficulty || 'Medium',
          tips: technicalQ.tips || '',
          answer: technicalQ.answer || ''
        })
      } else if (trainerCategory === 'hr') {
        setTrainerQuestion({
          question: `Why do you want to join ${selectedTopic}? Explain how your skills align with our culture.`,
          category: 'HR',
          difficulty: 'Medium',
          tips: 'State specific achievements, work culture alignment, and company products.',
          answer: `Sample Answer: I want to join ${selectedTopic} because of your commitment to client excellence and robust training programs. I thrive in structured, collaborative environments...`
        })
      } else {
        // Aptitude
        const aptQ = await geminiService.generateAptitudeTrainerQuestion(selectedTopic, 'Medium')
        setTrainerQuestion({
          ...aptQ,
          category: 'Aptitude',
          difficulty: 'Medium'
        })
      }
      showToast('Trainer question loaded!', 'success')
    } catch (err) {
      console.error(err)
      showToast('Error loading question.', 'error')
    } finally {
      setTrainerLoading(false)
    }
  }

  const handleEvaluateTrainerAnswer = async () => {
    if (!trainerAnswerText.trim()) {
      showToast('Please type your answer first.', 'warning')
      return
    }
    setTrainerEvalLoading(true)
    try {
      const evaluation = await geminiService.evaluateInterviewAnswer(
        trainerQuestion.question,
        trainerAnswerText,
        trainerQuestion.difficulty
      )
      setTrainerEval(evaluation)
      showToast('Answer evaluated!', 'success')
    } catch (err) {
      console.error(err)
      showToast('Error evaluating answer.', 'error')
    } finally {
      setTrainerEvalLoading(false)
    }
  }

  const fetchHRSTARGuidance = async () => {
    if (!trainerQuestion) return
    setStarLoading(true)
    try {
      const guidance = await geminiService.generateSTARGuidance('HR', trainerQuestion.question)
      setStarGuidance(guidance)
      showToast('STAR Guidance generated!', 'success')
    } catch (err) {
      console.error(err)
      showToast('Failed to load STAR guidance.', 'error')
    } finally {
      setStarLoading(false)
    }
  }

  const handleAptitudeSubmit = () => {
    if (!selectedAptitudeOption) {
      showToast('Please select an option first.', 'warning')
      return
    }
    setAptitudeSubmitted(true)
    if (selectedAptitudeOption === trainerQuestion.answer) {
      showToast('Correct Answer!', 'success')
    } else {
      showToast('Incorrect Answer. See explanation.', 'error')
    }
  }

  const handlePrint = () => {
    window.print()
  }

  // Badges Calculation for result step
  const getEarnedBadges = () => {
    if (!overallScores) return []
    const badges = []
    if (overallScores.Overall >= 8) badges.push({ name: 'Distinguished Fellow', desc: 'Aced the mock interview session' })
    if (overallScores.Technical >= 8) badges.push({ name: 'System Maestro', desc: 'Excellent score on engineering theory' })
    if (overallScores.Communication >= 8) badges.push({ name: 'Eloquent Speaker', desc: 'Clear and persuasive speech' })
    if (overallScores.HR >= 8) badges.push({ name: 'STAR Strategist', desc: 'Perfected STAR formatting for HR questions' })
    if (overallScores.Aptitude >= 8) badges.push({ name: 'Analytical Mind', desc: 'Outstanding problem solving score' })
    return badges
  }

  return (
    <div className="space-y-8 animate-fade-in print:bg-white print:text-black">
      
      {/* Header (Hidden when printing) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            AI Interview Coach
            <Brain className="w-8 h-8 text-indigo-400 animate-pulse" />
          </h1>
          <p className="text-gray-400 text-sm mt-1">
            Conduct 5-step alternating AI mock interviews with direct assessments, or practice specific concepts in our interactive Trainer.
          </p>
        </div>

        {/* Mode Selector */}
        <div className="flex bg-slate-900 border border-gray-800 p-1.5 rounded-xl self-start md:self-auto">
          <button
            onClick={() => { setActiveMode('mock'); setMockStep('config') }}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeMode === 'mock' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            AI Mock Interview
          </button>
          <button
            onClick={() => setActiveMode('trainer')}
            className={`px-4 py-2 text-xs font-semibold rounded-lg transition-all flex items-center gap-2 ${
              activeMode === 'trainer' 
                ? 'bg-indigo-600 text-white shadow-md' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            Question Trainer
          </button>
        </div>
      </div>

      {/* ==================================================================== */}
      {/* 1. MOCK INTERVIEW MODE */}
      {/* ==================================================================== */}
      {activeMode === 'mock' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* STEP 1: INTERVIEW CONFIGURATION */}
          {mockStep === 'config' && (
            <>
              <div className="lg:col-span-1 space-y-5 print:hidden">
                <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5">
                  <h3 className="font-bold text-sm text-white flex items-center gap-2">
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    Configure Interview
                  </h3>
                  
                  {/* Role */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400 font-medium flex items-center gap-1">
                      Role Selection <span className="text-rose-400">*</span>
                    </label>
                    <select
                      value={role}
                      onChange={(e) => setRole(e.target.value)}
                      className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none cursor-pointer transition-colors"
                    >
                      <option value="">-- Choose target role --</option>
                      {roles.map(r => (
                        <option key={r} value={r}>{r}</option>
                      ))}
                    </select>
                  </div>

                  {/* Company */}
                  <div className="space-y-1.5">
                    <label className="text-xs text-gray-400 font-medium flex items-center gap-1">
                      Target Company <span className="text-gray-600">(optional)</span>
                    </label>
                    <select
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none cursor-pointer transition-colors"
                    >
                      <option value="">-- General Preparation --</option>
                      {companies.map(c => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                  </div>

                  {mockLoading ? (
                    <div className="p-4 bg-slate-950/40 border border-gray-900 rounded-xl flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs text-indigo-400 font-medium">Initializing Simulator...</span>
                    </div>
                  ) : (
                    <button
                      onClick={startMockInterview}
                      disabled={!role}
                      className="w-full py-3 bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 disabled:from-gray-800 disabled:to-gray-800 disabled:text-gray-600 text-white rounded-xl font-semibold text-xs shadow-lg transition-all flex items-center justify-center gap-2 hover:scale-[1.01] active:scale-[0.99]"
                    >
                      <Sparkles className="w-4 h-4" />
                      Start Mock Interview
                    </button>
                  )}
                </div>

                <div className="p-4 border border-indigo-500/10 bg-[#0c1228]/35 rounded-xl flex items-start gap-3">
                  <Info className="w-5 h-5 text-indigo-400 flex-shrink-0 mt-0.5" />
                  <div className="text-xs text-gray-400 leading-relaxed space-y-1">
                    <p className="font-bold text-gray-200">How the session works:</p>
                    <p>1. You will be asked 5 questions (Technical, Company/HR, Aptitude mixture).</p>
                    <p>2. Provide your best response for each question.</p>
                    <p>3. Submit to get real-time scores, communication feedback and key tips.</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-2">
                <div className="h-full min-h-[400px] border border-dashed border-gray-800 bg-[#0a0f1d]/20 rounded-2xl flex flex-col items-center justify-center text-center p-10 space-y-4">
                  <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center">
                    <Trophy className="w-8 h-8 text-indigo-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-gray-400">AI Mock Interview Simulator</h3>
                    <p className="text-xs text-gray-550 mt-2 max-w-sm leading-relaxed">
                      Select your target role and click "Start Mock Interview" to test your readiness under a realistic, interactive dialogue.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* STEP 2: ACTIVE INTERVIEW CHAT DIALOG */}
          {mockStep === 'interview' && currentQuestion && (
            <div className="lg:col-span-3 space-y-6 max-w-4xl mx-auto">
              
              {/* Interview HUD */}
              <div className="flex items-center justify-between bg-slate-900 border border-gray-800 p-4 rounded-2xl">
                <div className="flex items-center gap-3">
                  <span className="w-8 h-8 bg-indigo-600/20 text-indigo-400 flex items-center justify-center rounded-lg font-bold text-sm">
                    Q{currentQuestion.questionNumber}
                  </span>
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      Question {currentQuestion.questionNumber} of 5
                    </h4>
                    <span className="text-[10px] text-gray-400">
                      Target: {role} {company ? `at ${company}` : ''}
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-6">
                  {/* Category & Difficulty */}
                  <div className="hidden sm:flex gap-2">
                    <span className={`px-2 py-0.5 border rounded-lg text-[9px] font-bold uppercase tracking-wider ${
                      categoryConfig[currentQuestion.category]?.bg || 'bg-gray-800'
                    } ${
                      categoryConfig[currentQuestion.category]?.border || 'border-gray-700'
                    } ${
                      categoryConfig[currentQuestion.category]?.color || 'text-white'
                    }`}>
                      {currentQuestion.category}
                    </span>
                  </div>

                  {/* Timer */}
                  <div className="flex items-center gap-2 bg-slate-950 px-3 py-1.5 border border-gray-800 rounded-xl">
                    <Timer className="w-3.5 h-3.5 text-indigo-400 animate-pulse" />
                    <span className="text-xs font-mono font-semibold text-gray-350">
                      {formatTime(timeElapsed)}
                    </span>
                  </div>
                </div>
              </div>

              {/* The Question Card */}
              <div className="p-6 border border-indigo-500/20 bg-indigo-950/10 rounded-2xl space-y-4">
                <p className="text-xs text-indigo-400 uppercase tracking-widest font-bold flex items-center gap-1.5">
                  <Brain className="w-3.5 h-3.5" />
                  Interviewer:
                </p>
                <h2 className="text-base font-semibold text-white leading-relaxed">
                  {currentQuestion.question}
                </h2>
                {currentQuestion.tips && (
                  <div>
                    <button
                      onClick={() => setShowTips(!showTips)}
                      className="text-[11px] text-indigo-400 hover:text-indigo-300 font-semibold underline flex items-center gap-1"
                    >
                      <Zap className="w-3 h-3 fill-indigo-400" />
                      {showTips ? 'Hide hint/tips' : 'Show expert tips'}
                    </button>
                    {showTips && (
                      <p className="mt-2 text-xs text-gray-405 bg-slate-950/60 p-3 border border-gray-800 rounded-xl leading-relaxed italic">
                        {currentQuestion.tips}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* Answer Input */}
              {!currentQuestionEval ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-400">Your Answer:</label>
                    <textarea
                      value={answerText}
                      onChange={(e) => setAnswerText(e.target.value)}
                      placeholder="Type your detailed interview answer here... (Tip: Structure using the STAR method for behavioral queries)"
                      rows={5}
                      className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-2xl p-4 text-xs text-white placeholder-gray-650 outline-none resize-y transition-colors leading-relaxed"
                    />
                  </div>

                  {evalLoading ? (
                    <div className="p-4 bg-slate-950 border border-gray-900 rounded-2xl flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs text-indigo-400 font-bold">AI evaluating answer... Please wait.</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleMockAnswerSubmit}
                      disabled={!answerText.trim()}
                      className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-500 text-white font-semibold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      Submit Answer
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ) : (
                /* EVALUATION DISPLAY FOR CURRENT STEP */
                <div className="space-y-6 animate-fade-in">
                  <div className="p-6 border border-emerald-500/20 bg-emerald-500/5 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-sm font-bold text-emerald-400 flex items-center gap-1.5">
                        <CheckCircle2 className="w-4.5 h-4.5" />
                        AI Evaluation & Score Card
                      </h4>
                      <div className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-center">
                        <span className="text-lg font-extrabold text-emerald-400">{currentQuestionEval.score}</span>
                        <span className="text-[10px] text-emerald-600 font-bold">/10</span>
                      </div>
                    </div>

                    {/* Breakdown Scores */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-2">
                      {[
                        { label: 'Technical', val: currentQuestionEval.technical },
                        { label: 'Communication', val: currentQuestionEval.communication },
                        { label: 'Confidence', val: currentQuestionEval.confidence },
                        { label: 'Problem Solving', val: currentQuestionEval.problemSolving }
                      ].map((item, idx) => (
                        <div key={idx} className="bg-slate-950/80 p-3 border border-gray-800 rounded-xl text-center">
                          <p className="text-[10px] text-gray-500 font-bold uppercase">{item.label}</p>
                          <p className="text-sm font-extrabold text-white mt-1">{item.val}/10</p>
                        </div>
                      ))}
                    </div>

                    {/* Specific Feedback */}
                    <div className="space-y-3 pt-2">
                      <h5 className="text-xs font-bold text-white">Feedback Breakdown:</h5>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="text-[11px] text-gray-400 bg-slate-950/40 p-3 border border-gray-900 rounded-xl leading-relaxed">
                          <strong className="text-gray-300 block mb-1">Technical:</strong>
                          {currentQuestionEval.feedback.technical}
                        </div>
                        <div className="text-[11px] text-gray-400 bg-slate-950/40 p-3 border border-gray-900 rounded-xl leading-relaxed">
                          <strong className="text-gray-300 block mb-1">Communication:</strong>
                          {currentQuestionEval.feedback.communication}
                        </div>
                      </div>
                    </div>

                    {/* Suggestions */}
                    {currentQuestionEval.suggestions && currentQuestionEval.suggestions.length > 0 && (
                      <div className="pt-2">
                        <h5 className="text-xs font-bold text-white mb-2">Key Improvement Tips:</h5>
                        <ul className="list-disc list-inside space-y-1">
                          {currentQuestionEval.suggestions.map((sug, idx) => (
                            <li key={idx} className="text-[11px] text-gray-300 leading-relaxed">{sug}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {/* Next Step Control */}
                  {mockLoading ? (
                    <div className="p-4 bg-slate-950 border border-gray-900 rounded-2xl flex items-center justify-center gap-3">
                      <div className="w-5 h-5 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs text-indigo-400 font-semibold">Generating Next Phase...</span>
                    </div>
                  ) : (
                    <button
                      onClick={handleNextMockQuestion}
                      className="w-full py-3 bg-gradient-to-r from-emerald-600 to-indigo-600 hover:from-emerald-500 hover:to-indigo-500 text-white font-bold text-xs rounded-xl shadow-lg transition-all flex items-center justify-center gap-2"
                    >
                      {history.length === 4 ? 'Complete Interview & View Results' : 'Proceed to Next Question'}
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* STEP 3: READINESS REPORT CARD & EXPORT */}
          {mockStep === 'result' && (
            <div className="lg:col-span-3 space-y-8 max-w-4xl mx-auto">
              
              {/* Export Panel (Print helper) */}
              <div className="flex justify-between items-center bg-slate-900 border border-gray-800 p-5 rounded-2xl print:hidden">
                <div>
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider">Report Compiled successfully</h4>
                  <p className="text-[10px] text-gray-400">Save this report, export to PDF, or try another mock interview.</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={handlePrint}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Download className="w-4 h-4" />
                    Export PDF / Print Report
                  </button>
                  <button
                    onClick={() => { setMockStep('config'); setOverallScores(null) }}
                    className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-gray-300 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all"
                  >
                    <RotateCcw className="w-4 h-4" />
                    New Interview
                  </button>
                </div>
              </div>

              {/* PRINT ONLY HEADER */}
              <div className="hidden print:block text-center border-b border-gray-300 pb-6 mb-6">
                <h1 className="text-3xl font-extrabold text-black">AI-Powered Career Readiness Report</h1>
                <p className="text-sm text-gray-600 mt-2">Mock Interview Assessment Transcript & Weak Area Roadmap</p>
                <div className="grid grid-cols-2 gap-4 text-left max-w-md mx-auto mt-6 text-xs text-gray-700">
                  <p><strong>Target Role:</strong> {role}</p>
                  <p><strong>Company context:</strong> {company || 'General'}</p>
                  <p><strong>Date Generated:</strong> {new Date().toLocaleDateString()}</p>
                </div>
              </div>

              {/* READINESS SCORE CARD */}
              {overallScores && (
                <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-6 print:border-gray-300 print:bg-white print:text-black">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-extrabold text-lg text-white print:text-black flex items-center gap-2">
                        <Award className="w-6 h-6 text-indigo-400" />
                        Readiness Score Card
                      </h3>
                      <p className="text-xs text-gray-500 print:text-gray-600 mt-0.5">Average metrics compiled across your 5 interview questions.</p>
                    </div>

                    <div className="px-5 py-2.5 bg-indigo-600/10 border border-indigo-600/20 text-indigo-400 rounded-2xl flex items-center gap-3">
                      <span className="text-2xl font-extrabold">{overallScores.Overall}</span>
                      <div className="text-left leading-none">
                        <span className="text-[10px] text-gray-400 font-bold block">OVERALL</span>
                        <span className="text-[9px] text-indigo-500 font-bold uppercase">Readiness</span>
                      </div>
                    </div>
                  </div>

                  {/* Category Scores Grid */}
                  <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                    {[
                      { label: 'Technical Score', score: overallScores.Technical, color: 'text-blue-400' },
                      { label: 'HR & Culture', score: overallScores.HR, color: 'text-violet-400' },
                      { label: 'Aptitude & Logic', score: overallScores.Aptitude, color: 'text-amber-400' },
                      { label: 'Communication', score: overallScores.Communication, color: 'text-emerald-400' },
                      { label: 'Confidence', score: overallScores.Confidence, color: 'text-pink-400' }
                    ].map((item, index) => (
                      <div key={index} className="bg-slate-950 p-4 border border-gray-800 rounded-xl text-center print:border-gray-300 print:bg-white">
                        <span className="text-[10px] text-gray-500 font-bold uppercase tracking-wider block">{item.label}</span>
                        <span className={`text-xl font-extrabold block mt-2 ${item.color} print:text-black`}>{item.score} <span className="text-xs text-gray-650 font-normal">/10</span></span>
                      </div>
                    ))}
                  </div>

                  {/* Badges Earned */}
                  {getEarnedBadges().length > 0 && (
                    <div className="pt-4 border-t border-gray-800/60 print:hidden">
                      <h4 className="text-xs font-bold text-gray-300 flex items-center gap-1.5 mb-3">
                        <Trophy className="w-4 h-4 text-indigo-400" />
                        Unlocked Performance Milestones
                      </h4>
                      <div className="flex flex-wrap gap-3">
                        {getEarnedBadges().map((badge, idx) => (
                          <div key={idx} className="flex items-center gap-2 bg-slate-900 border border-gray-800 px-3 py-2 rounded-xl">
                            <span className="p-1 bg-indigo-600/20 rounded-lg text-indigo-400">🏅</span>
                            <div>
                              <p className="text-[10px] font-bold text-white">{badge.name}</p>
                              <p className="text-[9px] text-gray-500">{badge.desc}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* WEAK AREA DETECTION & ROADMAP */}
              {weakAreaPlan && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  
                  {/* Left Column: Weak Topics & Resources */}
                  <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5 print:border-gray-300 print:bg-white print:text-black">
                    <h4 className="text-sm font-bold text-rose-400 flex items-center gap-1.5">
                      <AlertCircle className="w-4.5 h-4.5" />
                      Weak Area Diagnosis
                    </h4>
                    
                    <div className="space-y-4">
                      {weakAreaPlan.weakTopics?.map((item, idx) => (
                        <div key={idx} className="bg-slate-950 p-4 border border-gray-800 rounded-xl space-y-1.5 print:border-gray-300 print:bg-white">
                          <p className="text-xs font-bold text-white print:text-black">{item.topic}</p>
                          <p className="text-[11px] text-gray-450"><span className="text-rose-500 font-semibold">Gap:</span> {item.gapAnalysis}</p>
                          <p className="text-[11px] text-gray-450"><span className="text-indigo-400 font-semibold">Recommendation:</span> {item.recommendation}</p>
                        </div>
                      ))}
                    </div>

                    <h4 className="text-xs font-bold text-gray-300 pt-2 border-t border-gray-800/40">Recommended Revision Resources</h4>
                    <div className="space-y-2">
                      {weakAreaPlan.resources?.map((res, idx) => (
                        <div key={idx} className="flex justify-between items-center text-[11px] bg-slate-950 px-3 py-2.5 border border-gray-800 rounded-lg print:border-gray-300 print:bg-white">
                          <div>
                            <span className="font-semibold text-gray-200 print:text-black">{res.name}</span>
                            <span className="text-[9px] text-gray-500 ml-2">({res.type})</span>
                          </div>
                          <a
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-indigo-400 hover:text-indigo-300 underline font-semibold text-[10px]"
                          >
                            Explore Resource
                          </a>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right Column: Roadmap */}
                  <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5 print:border-gray-300 print:bg-white print:text-black">
                    <h4 className="text-sm font-bold text-indigo-400 flex items-center gap-1.5">
                      <Target className="w-4.5 h-4.5" />
                      Personalized Roadmap
                    </h4>

                    <div className="space-y-5 relative pl-4 border-l-2 border-indigo-600/30">
                      {weakAreaPlan.roadmap?.map((phase, idx) => (
                        <div key={idx} className="space-y-2 relative">
                          {/* Dot indicator */}
                          <span className="absolute -left-[21px] top-1 w-2.5 h-2.5 rounded-full bg-indigo-500 border-2 border-slate-900" />
                          
                          <p className="text-xs font-bold text-white print:text-black uppercase tracking-wider">{phase.phase}</p>
                          <p className="text-[10px] text-gray-500 font-medium italic">Focus: {phase.focus}</p>
                          <ul className="list-disc list-inside space-y-1 text-[11px] text-gray-450">
                            {phase.actionItems?.map((item, index) => (
                              <li key={index}>{item}</li>
                            ))}
                          </ul>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* TRANSCRIPT DETAILS (Useful for PDF output) */}
              <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-6 print:border-gray-300 print:bg-white print:text-black">
                <h3 className="font-extrabold text-sm text-white print:text-black">Full Interview Transcript & Questions</h3>
                <div className="space-y-6">
                  {history.map((q, idx) => (
                    <div key={idx} className="border-b border-gray-800/80 pb-4 space-y-2 last:border-b-0 print:border-gray-300">
                      <p className="text-xs font-bold text-indigo-400">Q{idx + 1}: {q.question}</p>
                      <p className="text-[11px] text-gray-300 leading-relaxed"><strong className="text-gray-400">Your Answer:</strong> {q.answer}</p>
                      <p className="text-[11px] text-emerald-400"><strong className="text-gray-400">Score:</strong> {q.evaluation?.score}/10 — {q.evaluation?.feedback?.technical}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ==================================================================== */}
      {/* 2. QUESTION TRAINER MODE */}
      {/* ==================================================================== */}
      {activeMode === 'trainer' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          {/* Trainer Sidebar Configuration */}
          <div className="lg:col-span-1 space-y-5">
            <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-5">
              <h3 className="font-bold text-sm text-white flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-indigo-400" />
                Trainer Settings
              </h3>

              {/* Trainer Category Selector */}
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-medium">Select Training Stream</label>
                <div className="grid grid-cols-3 gap-2 bg-slate-950 p-1 border border-gray-800 rounded-xl">
                  {['technical', 'hr', 'aptitude'].map(cat => (
                    <button
                      key={cat}
                      onClick={() => setTrainerCategory(cat)}
                      className={`py-1.5 text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all ${
                        trainerCategory === cat 
                          ? 'bg-indigo-600 text-white shadow-sm' 
                          : 'text-gray-400 hover:text-gray-205'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Topic Select */}
              <div className="space-y-1.5">
                <label className="text-xs text-gray-400 font-medium">
                  {trainerCategory === 'technical' ? 'Technical Subject' : trainerCategory === 'hr' ? 'Target Company' : 'Aptitude Topic'}
                </label>
                <select
                  value={selectedTopic}
                  onChange={(e) => setSelectedTopic(e.target.value)}
                  className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl py-2.5 px-3 text-xs text-white outline-none cursor-pointer"
                >
                  {trainerCategory === 'technical' && technicalTopics.map(t => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                  {trainerCategory === 'hr' && hrCompanies.map(c => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                  {trainerCategory === 'aptitude' && aptitudeTopics.map(a => (
                    <option key={a} value={a}>{a}</option>
                  ))}
                </select>
              </div>

              {trainerLoading ? (
                <div className="p-3 bg-slate-950/50 border border-gray-900 rounded-xl flex items-center justify-center gap-2">
                  <div className="w-4 h-4 border-2 border-indigo-500 border-t-transparent rounded-full animate-spin" />
                  <span className="text-xs text-indigo-400">Loading Question...</span>
                </div>
              ) : (
                <button
                  onClick={handleFetchTrainerQuestion}
                  className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold text-xs shadow-md transition-all flex items-center justify-center gap-1.5"
                >
                  <Sparkles className="w-4 h-4" />
                  Load {trainerCategory === 'technical' ? 'Technical' : trainerCategory === 'hr' ? 'HR' : 'Aptitude'} Question
                </button>
              )}
            </div>

            {/* Tip card */}
            <div className="p-4 border border-indigo-500/10 bg-[#0c1228]/35 rounded-xl flex items-start gap-3">
              <HelpCircle className="w-4.5 h-4.5 text-indigo-400 flex-shrink-0 mt-0.5" />
              <div className="text-[11px] text-gray-400 leading-relaxed space-y-1">
                <p className="font-bold text-gray-200">Continuous Training:</p>
                <p>Use this module to perform single-question revisions. You can see STAR methodologies for behavioral questions or solve multiple choice math/logic items.</p>
              </div>
            </div>
          </div>

          {/* Trainer Question Display Panel */}
          <div className="lg:col-span-2">
            {trainerQuestion ? (
              <div className="space-y-6 animate-fade-in">
                
                {/* Topic Header badge */}
                <div className="flex items-center gap-2">
                  <span className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold uppercase border ${
                    categoryConfig[trainerQuestion.category]?.bg || 'bg-gray-800'
                  } ${
                    categoryConfig[trainerQuestion.category]?.border || 'border-gray-700'
                  } ${
                    categoryConfig[trainerQuestion.category]?.color || 'text-white'
                  }`}>
                    {trainerQuestion.category} — {selectedTopic}
                  </span>
                  <span className={`px-2.5 py-1 border rounded-lg text-[10px] font-extrabold uppercase ${
                    difficultyConfig[trainerQuestion.difficulty]?.bg
                  } ${difficultyConfig[trainerQuestion.difficulty]?.border} ${difficultyConfig[trainerQuestion.difficulty]?.text}`}>
                    {trainerQuestion.difficulty}
                  </span>
                </div>

                {/* The Question Box */}
                <div className="p-6 border border-gray-800 bg-[#0a0f1d]/45 rounded-2xl space-y-3">
                  <h3 className="text-sm text-gray-405 font-bold">Question:</h3>
                  <p className="text-white text-sm font-medium leading-relaxed">{trainerQuestion.question}</p>
                  
                  {trainerQuestion.tips && (
                    <div className="pt-2">
                      <p className="text-[10px] text-indigo-400 font-bold uppercase tracking-wider">Expert Tip:</p>
                      <p className="text-[11px] text-gray-400 italic mt-0.5">{trainerQuestion.tips}</p>
                    </div>
                  )}
                </div>

                {/* APTITUDE OPTIONS FLOW */}
                {trainerCategory === 'aptitude' ? (
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 gap-2.5">
                      {trainerQuestion.options?.map((option, idx) => {
                        const isSelected = selectedAptitudeOption === option
                        return (
                          <button
                            key={idx}
                            disabled={aptitudeSubmitted}
                            onClick={() => setSelectedAptitudeOption(option)}
                            className={`w-full text-left p-3.5 border rounded-xl text-xs font-medium transition-all ${
                              isSelected
                                ? 'bg-indigo-600/10 border-indigo-500 text-indigo-300'
                                : 'bg-slate-950 border-gray-800 text-gray-300 hover:border-gray-700'
                            }`}
                          >
                            {option}
                          </button>
                        )
                      })}
                    </div>

                    {!aptitudeSubmitted ? (
                      <button
                        onClick={handleAptitudeSubmit}
                        disabled={!selectedAptitudeOption}
                        className="w-full py-2.5 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-500 text-white rounded-xl font-bold text-xs shadow-md transition-colors"
                      >
                        Submit Option
                      </button>
                    ) : (
                      <div className="p-5 bg-indigo-950/20 border border-indigo-500/10 rounded-2xl space-y-3">
                        <div className="flex items-center gap-2">
                          {selectedAptitudeOption === trainerQuestion.answer ? (
                            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                          ) : (
                            <XCircle className="w-5 h-5 text-rose-500" />
                          )}
                          <p className="text-xs font-bold text-white">
                            {selectedAptitudeOption === trainerQuestion.answer ? 'Correct Answer Selected!' : 'Incorrect Option Selected'}
                          </p>
                        </div>
                        <p className="text-[11px] text-gray-300"><strong className="text-indigo-400">Correct Answer:</strong> {trainerQuestion.answer}</p>
                        <div className="pt-2 border-t border-gray-800/40">
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider mb-1">Step-by-Step Explanation:</p>
                          <p className="text-[11px] text-gray-405 leading-relaxed">{trainerQuestion.explanation}</p>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* TECHNICAL & HR RESPONSE FORM */
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-400">Your Answer Proposal:</label>
                      <textarea
                        value={trainerAnswerText}
                        onChange={(e) => setTrainerAnswerText(e.target.value)}
                        placeholder="Draft your answer to submit for evaluation, or use the guidance buttons below..."
                        rows={4}
                        className="w-full bg-slate-950 border border-gray-800 focus:border-indigo-500 rounded-xl p-3 text-xs text-white placeholder-gray-700 outline-none resize-y transition-colors"
                      />
                    </div>

                    <div className="flex gap-2">
                      {trainerEvalLoading ? (
                        <div className="flex-1 py-2 bg-slate-950/80 border border-gray-900 text-center text-xs text-indigo-400 font-semibold rounded-xl">
                          Evaluating...
                        </div>
                      ) : (
                        <button
                          onClick={handleEvaluateTrainerAnswer}
                          disabled={!trainerAnswerText.trim()}
                          className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-500 text-white font-bold text-xs rounded-xl shadow-md transition-colors"
                        >
                          Evaluate Answer
                        </button>
                      )}

                      {trainerCategory === 'hr' && (
                        <>
                          {starLoading ? (
                            <div className="px-4 py-2 bg-slate-950/80 border border-gray-900 text-center text-xs text-violet-400 font-semibold rounded-xl">
                              Loading STAR...
                            </div>
                          ) : (
                            <button
                              onClick={fetchHRSTARGuidance}
                              className="px-4 py-2 bg-violet-600/15 border border-violet-500/20 hover:bg-violet-600/25 text-violet-400 font-bold text-xs rounded-xl transition-colors"
                            >
                              Get STAR Guidance
                            </button>
                          )}
                        </>
                      )}
                    </div>

                    {/* Evaluated Score displaying below */}
                    {trainerEval && (
                      <div className="p-5 border border-emerald-500/10 bg-emerald-500/5 rounded-xl space-y-3">
                        <div className="flex justify-between items-center">
                          <h4 className="text-xs font-bold text-emerald-400">Evaluation Score: {trainerEval.score}/10</h4>
                        </div>
                        <p className="text-[11px] text-gray-300 leading-relaxed">{trainerEval.feedback.technical}</p>
                        {trainerEval.suggestions?.length > 0 && (
                          <div className="pt-2 border-t border-gray-800/40">
                            <span className="text-[10px] text-gray-400 font-bold uppercase block mb-1">Key Suggestion:</span>
                            <span className="text-[11px] text-gray-305">{trainerEval.suggestions[0]}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* STAR Guidance displays here */}
                    {starGuidance && (
                      <div className="p-5 border border-violet-500/15 bg-violet-950/10 rounded-xl space-y-4">
                        <h4 className="text-xs font-bold text-violet-400 uppercase tracking-wider">STAR Structuring Guide</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-[11px] text-gray-400">
                          <div className="bg-slate-950/60 p-2.5 border border-gray-900 rounded-lg">
                            <strong className="text-violet-300 block mb-0.5">SITUATION</strong>
                            {starGuidance.situation}
                          </div>
                          <div className="bg-slate-950/60 p-2.5 border border-gray-900 rounded-lg">
                            <strong className="text-violet-300 block mb-0.5">TASK</strong>
                            {starGuidance.task}
                          </div>
                          <div className="bg-slate-950/60 p-2.5 border border-gray-900 rounded-lg">
                            <strong className="text-violet-300 block mb-0.5">ACTION</strong>
                            {starGuidance.action}
                          </div>
                          <div className="bg-slate-950/60 p-2.5 border border-gray-900 rounded-lg">
                            <strong className="text-violet-300 block mb-0.5">RESULT</strong>
                            {starGuidance.result}
                          </div>
                        </div>

                        <div className="pt-2 border-t border-gray-800/40">
                          <p className="text-[10px] text-violet-400 font-bold uppercase mb-1">Model Answer Proposal:</p>
                          <p className="text-[11px] text-gray-300 leading-relaxed italic">{starGuidance.idealAnswer}</p>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="h-full min-h-[350px] border border-dashed border-gray-800 bg-[#0a0f1d]/20 rounded-2xl flex flex-col items-center justify-center text-center p-10 space-y-4 animate-fade-in">
                <div className="w-12 h-12 rounded-xl bg-indigo-500/10 flex items-center justify-center">
                  <BookOpen className="w-6 h-6 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-gray-400">Trainer Board Idle</h3>
                  <p className="text-xs text-gray-500 mt-1.5 max-w-xs leading-relaxed">
                    Select a training category and click <strong className="text-gray-400">"Load Question"</strong> to start practicing technical or HR questions.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default InterviewPrep
