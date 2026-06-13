import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { 
  Sparkles, 
  ArrowRight, 
  FileCheck, 
  TrendingUp, 
  MessageSquare, 
  Map, 
  Award, 
  Code,
  Zap,
  ChevronDown,
  ChevronUp
} from 'lucide-react'

export const LandingPage = () => {
  const [openFaq, setOpenFaq] = useState(null)

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index)
  }

  const features = [
    {
      title: 'AI Resume Analyzer',
      description: 'Upload your PDF resume to receive instant ATS scores, strengths, and recommendations for improvements.',
      icon: FileCheck,
      color: 'from-blue-500 to-indigo-500'
    },
    {
      title: 'Skill Gap Detector',
      description: 'Select your target job role and compare your current capabilities with what hiring managers want.',
      icon: TrendingUp,
      color: 'from-emerald-500 to-teal-500'
    },
    {
      title: 'AI Chat Assistant',
      description: 'Ask career guidance, placement prep, technology questions, and project ideas to our 24/7 AI tutor.',
      icon: MessageSquare,
      color: 'from-violet-500 to-fuchsia-500'
    },
    {
      title: 'Roadmap Generator',
      description: 'Map out your tech career path with custom month-by-month learning milestones, resources, and projects.',
      icon: Map,
      color: 'from-amber-500 to-orange-500'
    },
    {
      title: 'Interview Simulator',
      description: 'Practice HR, coding, and aptitude questions tailored to MNCs like TCS, Infosys, and Cognizant.',
      icon: Award,
      color: 'from-rose-500 to-pink-500'
    },
    {
      title: 'Project Recommendations',
      description: 'Receive custom developer project plans suited to your current experience and career objectives.',
      icon: Code,
      color: 'from-cyan-500 to-sky-500'
    }
  ]

  const faqs = [
    {
      q: 'How does the AI analyze my resume?',
      a: 'We parse the text from your uploaded PDF resume and process it using the Google Gemini API. The AI evaluates your structure, experience highlights, and tech stacks against real-world Applicant Tracking System (ATS) guidelines and industry keywords.'
    },
    {
      q: 'Is my data secure?',
      a: 'Absolutely. We use Supabase security protocols to ensure your profile details, chat logs, and generated roadmaps are private and accessible only by you through Row Level Security (RLS).'
    },
    {
      q: 'Can I choose specific companies for interview prep?',
      a: 'Yes! Our Interview module currently features question templates and answers targeted for major companies like TCS, Wipro, Accenture, Cognizant, and Infosys.'
    },
    {
      q: 'Is there a limit on AI requests?',
      a: 'Our default Demo Mode simulates standard results, while configuring your own Gemini API key grants you fully unrestricted, free access to real AI processing.'
    }
  ]

  return (
    <div className="bg-[#030712] text-gray-100 min-h-screen relative overflow-hidden">
      
      {/* Background Decorative Glows */}
      <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute top-1/2 right-1/4 w-[500px] h-[500px] bg-violet-600/10 rounded-full blur-[110px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 bg-[#030712]/85 backdrop-blur-md border-b border-gray-800/60 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-500 to-violet-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg bg-gradient-to-r from-white to-indigo-300 bg-clip-text text-transparent">
              Career AI
            </span>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/login" className="text-sm font-medium text-gray-400 hover:text-white transition-colors">
              Sign In
            </Link>
            <Link 
              to="/register" 
              className="text-sm font-medium px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl shadow-lg shadow-indigo-600/25 transition-all duration-200"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative pt-20 pb-24 md:pt-28 md:pb-32 px-6">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="inline-flex items-center gap-2 px-3 py-1 bg-indigo-950/50 border border-indigo-500/30 rounded-full text-xs font-semibold text-indigo-300"
          >
            <Zap className="w-3.5 h-3.5 fill-indigo-400 text-indigo-400" />
            Empowered by Google Gemini & Supabase
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-6xl font-extrabold tracking-tight leading-tight md:leading-none"
          >
            Accelerate Your Professional Career with{' '}
            <span className="bg-gradient-to-r from-indigo-400 via-violet-400 to-teal-300 bg-clip-text text-transparent">
              AI-Driven Guidance
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.2 }}
            className="text-base md:text-xl text-gray-400 max-w-3xl mx-auto leading-relaxed"
          >
            Resume ATS optimization, personalized development roadmaps, interactive skill gap mapping, and placement preparation resources built to get you hired.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-4"
          >
            <Link
              to="/register"
              className="flex items-center gap-2 px-6 py-3.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-semibold shadow-xl shadow-indigo-600/20 transition-all duration-200 w-full sm:w-auto justify-center"
            >
              Start Free Today
              <ArrowRight className="w-5 h-5" />
            </Link>
            <a
              href="#features"
              className="px-6 py-3.5 bg-slate-900 hover:bg-slate-800 text-gray-300 rounded-xl font-semibold border border-gray-800 transition-colors w-full sm:w-auto text-center"
            >
              Explore Features
            </a>
          </motion.div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section id="features" className="py-20 bg-slate-950/40 border-t border-gray-900 px-6 relative">
        <div className="max-w-7xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Unleash Full Professional Potential</h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Everything you need to upskill, prepare, and land your dream job in technical development.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, idx) => {
              const Icon = feature.icon
              return (
                <motion.div
                  key={feature.title}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.05 }}
                  className="p-6 border border-gray-800/60 bg-[#0a0f1d]/50 rounded-2xl flex flex-col gap-4 group hover:border-gray-700/80 transition-all duration-200"
                >
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-tr ${feature.color} flex items-center justify-center shadow-lg`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                  <h3 className="font-semibold text-lg text-white group-hover:text-indigo-400 transition-colors">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{feature.description}</p>
                </motion.div>
              )
            })}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">How Career AI Works</h2>
            <p className="text-gray-400">Achieve your milestones in three clear phases.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 relative">
            <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-indigo-950 -z-10 hidden md:block" />

            <div className="p-6 border border-gray-800 bg-[#050811] rounded-2xl text-center space-y-4">
              <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-500/40 text-indigo-400 font-bold flex items-center justify-center mx-auto">
                1
              </div>
              <h3 className="font-semibold text-lg">Create Your Profile</h3>
              <p className="text-sm text-gray-400">
                Register in seconds and specify your current technical skills and target career goal.
              </p>
            </div>

            <div className="p-6 border border-gray-800 bg-[#050811] rounded-2xl text-center space-y-4">
              <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-500/40 text-indigo-400 font-bold flex items-center justify-center mx-auto">
                2
              </div>
              <h3 className="font-semibold text-lg">Upload & Analyze</h3>
              <p className="text-sm text-gray-400">
                Submit your resume to detect missing keywords, analyze skill gaps, and run interview simulators.
              </p>
            </div>

            <div className="p-6 border border-gray-800 bg-[#050811] rounded-2xl text-center space-y-4">
              <div className="w-10 h-10 rounded-full bg-indigo-950 border border-indigo-500/40 text-indigo-400 font-bold flex items-center justify-center mx-auto">
                3
              </div>
              <h3 className="font-semibold text-lg">Execute Roadmap</h3>
              <p className="text-sm text-gray-400">
                Follow your structured monthly goals, finish suggested portfolio projects, and pass placements.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 bg-slate-950/40 border-t border-gray-900 px-6">
        <div className="max-w-6xl mx-auto space-y-16">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Trusted by Aspiring Software Engineers</h2>
            <p className="text-gray-400">Here is what job seekers say about their preparation.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <div className="p-6 border border-gray-800/40 bg-[#0a0f1d]/30 rounded-2xl space-y-4">
              <p className="text-sm text-gray-400 italic">
                "The Resume Analyzer was a game changer. I added the recommended TypeScript keywords, and within a week, got shortlists from Accenture and TCS."
              </p>
              <div>
                <p className="font-semibold text-sm text-white">Aditya K.</p>
                <p className="text-[10px] text-indigo-400">Placement candidate, B.Tech CSE</p>
              </div>
            </div>
            <div className="p-6 border border-gray-800/40 bg-[#0a0f1d]/30 rounded-2xl space-y-4">
              <p className="text-sm text-gray-400 italic">
                "I generated a Full Stack roadmap. The structured monthly milestones kept me on track, and the project recommendations matched what my interviewer asked!"
              </p>
              <div>
                <p className="font-semibold text-sm text-white">Nisha M.</p>
                <p className="text-[10px] text-indigo-400">Associate Software Engineer</p>
              </div>
            </div>
            <div className="p-6 border border-gray-800/40 bg-[#0a0f1d]/30 rounded-2xl space-y-4">
              <p className="text-sm text-gray-400 italic">
                "The interview prep module has authentic TCS and Infosys HR questions. The model answers helped me frame my answers with confidence."
              </p>
              <div>
                <p className="font-semibold text-sm text-white">Rahul S.</p>
                <p className="text-[10px] text-indigo-400">System Engineer Candidate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="py-20 px-6">
        <div className="max-w-3xl mx-auto space-y-12">
          <div className="text-center space-y-4">
            <h2 className="text-3xl font-bold">Frequently Asked Questions</h2>
            <p className="text-gray-400">Find answers to quick doubts.</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, index) => {
              const isOpen = openFaq === index
              return (
                <div key={index} className="border border-gray-800 bg-[#0a0f1d]/40 rounded-xl overflow-hidden">
                  <button
                    onClick={() => toggleFaq(index)}
                    className="w-full flex items-center justify-between p-5 text-left font-semibold text-sm hover:bg-gray-800/20 transition-colors"
                  >
                    <span>{faq.q}</span>
                    {isOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {isOpen && (
                    <div className="p-5 pt-0 text-sm text-gray-400 border-t border-gray-800/40 leading-relaxed">
                      {faq.a}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-900 py-12 px-6 bg-slate-950/80">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 text-center md:text-left">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center">
              <Sparkles className="w-4 h-4 text-white" />
            </div>
            <span className="font-bold text-gray-200">Career AI</span>
          </div>

          <p className="text-xs text-gray-500">
            © {new Date().getFullYear()} AI-Powered Career Assistant. All rights reserved.
          </p>

          <div className="flex gap-4 text-xs text-gray-400">
            <a href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Terms of Service</a>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default LandingPage
