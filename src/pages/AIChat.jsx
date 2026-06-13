import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../context/AuthContext'
import { useToast } from '../context/ToastContext'
import { geminiService } from '../services/geminiService'
import { supabase } from '../services/supabaseClient'
import { 
  Send, 
  Trash2, 
  Bot, 
  User, 
  HelpCircle,
  Copy,
  Check,
  RefreshCw
} from 'lucide-react'

// Simple markdown-like formatting for AI responses
const formatMessage = (text) => {
  if (!text) return ''
  // Bold: **text**
  let formatted = text.replace(/\*\*(.*?)\*\*/g, '<strong class="text-white font-semibold">$1</strong>')
  // Italic: *text*
  formatted = formatted.replace(/\*(.*?)\*/g, '<em class="text-gray-300">$1</em>')
  // Code: `code`
  formatted = formatted.replace(/`([^`]+)`/g, '<code class="px-1.5 py-0.5 bg-slate-900 border border-gray-800 rounded text-indigo-300 text-[10px] font-mono">$1</code>')
  // Numbered lists
  formatted = formatted.replace(/^\d+\.\s+(.+)$/gm, '<div class="flex gap-2 mt-1"><span class="text-indigo-400 font-bold flex-shrink-0">•</span><span>$1</span></div>')
  // Bullet points
  formatted = formatted.replace(/^[-•]\s+(.+)$/gm, '<div class="flex gap-2 mt-1"><span class="text-indigo-400 flex-shrink-0">›</span><span>$1</span></div>')
  // Line breaks
  formatted = formatted.replace(/\n\n/g, '<br/><br/>')
  formatted = formatted.replace(/\n/g, '<br/>')
  return formatted
}

const MessageBubble = ({ msg }) => {
  const isAI = msg.sender === 'assistant'
  const [copied, setCopied] = useState(false)

  const handleCopy = () => {
    navigator.clipboard.writeText(msg.message)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className={`flex gap-3 group ${isAI ? 'mr-auto max-w-[85%]' : 'ml-auto max-w-[80%] flex-row-reverse'}`}>
      
      {/* Avatar */}
      <div className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 border ${
        isAI ? 'bg-indigo-950 border-indigo-500/20 text-indigo-400' : 'bg-slate-900 border-gray-800 text-gray-400'
      }`}>
        {isAI ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
      </div>

      <div className="flex flex-col gap-1 min-w-0">
        {/* Bubble */}
        <div className={`p-4 rounded-2xl text-xs leading-relaxed relative ${
          isAI 
            ? 'bg-[#0e162f]/80 text-gray-200 border border-indigo-500/10 rounded-tl-none' 
            : 'bg-gradient-to-br from-indigo-600 to-violet-700 text-white rounded-tr-none shadow-lg shadow-indigo-600/20'
        }`}>
          {isAI ? (
            <div 
              className="whitespace-pre-line prose-sm"
              dangerouslySetInnerHTML={{ __html: formatMessage(msg.message) }}
            />
          ) : (
            <p className="whitespace-pre-line">{msg.message}</p>
          )}
        </div>

        {/* Copy button for AI messages */}
        {isAI && (
          <button
            onClick={handleCopy}
            className="opacity-0 group-hover:opacity-100 transition-opacity self-start flex items-center gap-1 text-[10px] text-gray-500 hover:text-gray-300 px-2 py-0.5 rounded"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied!' : 'Copy'}
          </button>
        )}
      </div>
    </div>
  )
}

export const AIChat = () => {
  const { user, isDemo } = useAuth()
  const { showToast } = useToast()
  
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(false)
  const [sessionId, setSessionId] = useState(null)
  const [charCount, setCharCount] = useState(0)
  const sendingRef = useRef(false)
  
  const chatEndRef = useRef(null)
  const inputRef = useRef(null)
  const MAX_CHARS = 500

  const suggestedPrompts = [
    'How should I prepare for a Full Stack Developer role?',
    'Give me 3 portfolio projects for an AI Engineer.',
    'What HR questions are asked at TCS and Infosys?',
    'How do I explain recursion during a coding interview?'
  ]

  useEffect(() => {
    const initChat = async () => {
      let session = sessionStorage.getItem('chat_session_id')
      if (!session) {
        // Must be a valid UUID — chat_history.session_id is uuid type in Supabase
        session = crypto.randomUUID()
        sessionStorage.setItem('chat_session_id', session)
      }
      setSessionId(session)

      if (isDemo) {
        const stored = localStorage.getItem('demo_chat_messages')
        if (stored) {
          setMessages(JSON.parse(stored))
        } else {
          const welcome = [{
            id: 'w1',
            sender: 'assistant',
            message: 'Hello! 👋 I\'m your AI Career Coach powered by Google Gemini.\n\nI can help you with:\n- **Resume improvement** and ATS optimization\n- **Interview preparation** for major tech companies\n- **Career roadmaps** and skill gap analysis\n- **Project ideas** tailored to your goals\n\nAsk me anything!',
            timestamp: new Date().toISOString()
          }]
          setMessages(welcome)
          localStorage.setItem('demo_chat_messages', JSON.stringify(welcome))
        }
        return
      }

      try {
        const { data, error } = await supabase
          .from('chat_history')
          .select('*')
          .eq('user_id', user.id)
          .order('timestamp', { ascending: true })

        if (error) throw error
        
        if (data && data.length > 0) {
          setMessages(data)
        } else {
          const welcomeMsg = {
            user_id: user.id,
            session_id: session,
            sender: 'assistant',
            message: 'Hello! 👋 I\'m your AI Career Coach. Ask me anything about resume improvement, technology paths, project ideas, or placement interviews!'
          }
          const { data: inserted, error: insErr } = await supabase
            .from('chat_history')
            .insert(welcomeMsg)
            .select()
            .single()

          if (!insErr && inserted) {
            setMessages([inserted])
          }
        }
      } catch (err) {
        console.error('Error loading chat history:', err)
        showToast('Could not load chat history.', 'error')
      }
    }

    if (user) {
      initChat()
    }
  }, [user, isDemo, showToast])

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  const handleSend = useCallback(async (textToSend) => {
    const msgText = (textToSend || input).trim()
    if (!msgText || loading || sendingRef.current) return
    
    sendingRef.current = true
    if (!textToSend) setInput('')
    setCharCount(0)

    const newUserMsg = {
      id: Math.random().toString(),
      sender: 'user',
      message: msgText,
      timestamp: new Date().toISOString()
    }

    setMessages(prev => [...prev, newUserMsg])
    setLoading(true)

    if (isDemo) {
      const updated = [...messages, newUserMsg]
      localStorage.setItem('demo_chat_messages', JSON.stringify(updated))
    } else {
      try {
        await supabase.from('chat_history').insert({
          user_id: user.id,
          session_id: sessionId,
          sender: 'user',
          message: msgText
        })
      } catch (err) {
        console.error('Failed to save user message:', err)
      }
    }

    try {
      const chatHistoryContext = messages.map(m => ({
        sender: m.sender,
        message: m.message
      }))
      const aiReply = await geminiService.chat(msgText, chatHistoryContext)

      const newAiMsg = {
        id: Math.random().toString(),
        sender: 'assistant',
        message: aiReply,
        timestamp: new Date().toISOString()
      }

      setMessages(prev => [...prev, newAiMsg])

      if (isDemo) {
        const updated = [...messages, newUserMsg, newAiMsg]
        localStorage.setItem('demo_chat_messages', JSON.stringify(updated))
      } else {
        await supabase.from('chat_history').insert({
          user_id: user.id,
          session_id: sessionId,
          sender: 'assistant',
          message: aiReply
        })
      }
    } catch (err) {
      console.error('Gemini error:', err)
      showToast('Error getting response. Try again.', 'error')
    } finally {
      setLoading(false)
      sendingRef.current = false
      inputRef.current?.focus()
    }
  }, [input, loading, messages, isDemo, user, sessionId, showToast])

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const handleClearChat = async () => {
    if (isDemo) {
      localStorage.removeItem('demo_chat_messages')
      const welcome = [{
        id: 'w1',
        sender: 'assistant',
        message: 'Hello! 👋 I\'m your AI Career Coach. Ask me anything about resume improvement, technology paths, project ideas, or placement interviews!',
        timestamp: new Date().toISOString()
      }]
      setMessages(welcome)
      localStorage.setItem('demo_chat_messages', JSON.stringify(welcome))
      showToast('Chat cleared!', 'success')
      return
    }

    try {
      const { error } = await supabase
        .from('chat_history')
        .delete()
        .eq('user_id', user.id)

      if (error) throw error
      setMessages([{
        id: 'w1',
        sender: 'assistant',
        message: 'Chat cleared. How can I help you today?',
        timestamp: new Date().toISOString()
      }])
      showToast('Chat history cleared!', 'success')
    } catch (err) {
      console.error('Error clearing chat:', err)
      showToast('Failed to clear chat.', 'error')
    }
  }

  return (
    <div className="h-[calc(100vh-8rem)] flex flex-col border border-gray-800 bg-[#0a0f1d]/40 rounded-2xl overflow-hidden">
      
      {/* Header */}
      <div className="px-5 py-3.5 border-b border-gray-800/80 bg-[#0a0f1d]/75 flex justify-between items-center flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500/20 to-violet-500/20 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Bot className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-sm text-white flex items-center gap-1.5">
              AI Career Coach
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            </h2>
            <p className="text-[10px] text-gray-500">Powered by Google Gemini • 24/7 Career Guidance</p>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className="text-[10px] text-gray-600 hidden sm:block">{messages.length} messages</span>
          <button
            onClick={handleClearChat}
            title="Clear Chat"
            className="p-2 text-gray-500 hover:text-rose-400 hover:bg-slate-900/60 rounded-xl transition-all"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Messages Scroll Area */}
      <div className="flex-1 overflow-y-auto p-5 space-y-4 no-scrollbar">
        
        {messages.map((msg) => (
          <MessageBubble key={msg.id} msg={msg} />
        ))}

        {/* Loading / Typing indicator */}
        {loading && (
          <div className="flex gap-3 mr-auto max-w-[85%]">
            <div className="w-8 h-8 rounded-xl bg-indigo-950 border border-indigo-500/20 text-indigo-400 flex items-center justify-center flex-shrink-0">
              <Bot className="w-4 h-4 animate-pulse" />
            </div>
            <div className="p-4 bg-[#0e162f]/80 border border-indigo-500/10 rounded-2xl rounded-tl-none flex items-center gap-1.5">
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
              <span className="w-2 h-2 bg-indigo-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
            </div>
          </div>
        )}

        <div ref={chatEndRef} />
      </div>

      {/* Suggested Prompts & Input */}
      <div className="p-4 border-t border-gray-800/80 bg-[#0a0f1d]/50 space-y-3 flex-shrink-0">
        
        {messages.length <= 1 && (
          <div className="space-y-2">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" />
              Suggested Topics:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {suggestedPrompts.map((p) => (
                <button
                  key={p}
                  onClick={() => handleSend(p)}
                  disabled={loading}
                  className="p-2.5 bg-[#060a13] border border-gray-800/60 hover:border-indigo-500/40 hover:bg-[#0a1020] text-left text-[11px] text-gray-400 hover:text-indigo-300 rounded-xl transition-all disabled:opacity-50"
                >
                  {p}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Input Bar */}
        <div className="flex gap-2 items-end">
          <div className="flex-1 bg-slate-950 border border-gray-800 focus-within:border-indigo-500/80 rounded-xl overflow-hidden transition-colors">
            <textarea
              ref={inputRef}
              value={input}
              onChange={(e) => {
                const val = e.target.value.slice(0, MAX_CHARS)
                setInput(val)
                setCharCount(val.length)
              }}
              onKeyDown={handleKeyDown}
              disabled={loading}
              placeholder="Ask a career question... (Enter to send, Shift+Enter for new line)"
              rows={1}
              className="w-full bg-transparent px-4 py-3 text-xs text-white placeholder-gray-500 outline-none resize-none max-h-32 leading-relaxed"
              style={{ minHeight: '42px' }}
            />
            {charCount > MAX_CHARS * 0.8 && (
              <div className="px-4 pb-2 text-[10px] text-gray-500 text-right">
                {charCount}/{MAX_CHARS}
              </div>
            )}
          </div>
          <button
            onClick={() => handleSend()}
            disabled={loading || !input.trim()}
            className="p-3 bg-indigo-600 hover:bg-indigo-500 disabled:bg-gray-800 disabled:text-gray-600 text-white rounded-xl transition-colors flex-shrink-0 shadow-lg shadow-indigo-600/20 disabled:shadow-none"
          >
            {loading ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
          </button>
        </div>
      </div>
    </div>
  )
}

export default AIChat
