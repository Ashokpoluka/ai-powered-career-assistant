import { GoogleGenerativeAI } from '@google/generative-ai'

// Retrieve API key from environment
const getApiKey = () => {
  const localKey = localStorage.getItem('user_gemini_api_key');
  if (localKey) return localKey;
  return import.meta.env.VITE_GEMINI_API_KEY || '';
};

// Check if Gemini is configured with a valid-looking key
export const isGeminiConfigured = () => {
  const key = getApiKey();
  if (!key || key.length <= 5) return false;
  // Valid Gemini API keys start with 'AIzaSy' or 'AQ'
  if (!key.startsWith('AIzaSy') && !key.startsWith('AQ')) {
    console.warn(
      '[GeminiService] API key appears invalid (should start with "AIzaSy..." or "AQ..."). ' +
      'Get a valid key at https://aistudio.google.com/app/apikey'
    );
    return false;
  }
  return true;
};

// Initialize the Gemini SDK helper
const getModel = () => {
  const key = getApiKey();
  // Reject missing or invalid-format keys (valid Gemini keys start with AIzaSy or AQ)
  if (!key || (!key.startsWith('AIzaSy') && !key.startsWith('AQ'))) return null;
  const genAI = new GoogleGenerativeAI(key);
  return genAI.getGenerativeModel({ 
    model: 'gemini-2.5-flash',
    generationConfig: { responseMimeType: 'application/json' }
  });
};

// ==========================================
// GEMINI REQUEST MANAGER (Logging, Throttling, Deduplication)
// ==========================================
let totalRequestsCount = 0;
const inFlightRequests = new Map();
let lastRequestTime = 0;
const THROTTLE_MS = 1500; // minimum gap of 1.5s between consecutive API calls to prevent 429

const executeWithThrottlingAndLogging = async (callName, key, executeCallFn) => {
  totalRequestsCount++;
  const currentReqId = totalRequestsCount;
  const timestamp = new Date().toISOString();
  console.log(`[GeminiService] [REQ #${currentReqId}] ${timestamp} Starting call: ${callName}`);

  // Deduplication
  if (inFlightRequests.has(key)) {
    console.log(`[GeminiService] [REQ #${currentReqId}] Deduplicating concurrent request for: ${callName}`);
    return inFlightRequests.get(key);
  }

  // Throttling
  const now = Date.now();
  const timeSinceLastCall = now - lastRequestTime;
  if (timeSinceLastCall < THROTTLE_MS) {
    const delayMs = THROTTLE_MS - timeSinceLastCall;
    console.log(`[GeminiService] [REQ #${currentReqId}] Throttling call for ${delayMs}ms to respect rate limits.`);
    await new Promise(resolve => setTimeout(resolve, delayMs));
  }
  lastRequestTime = Date.now();

  const promise = (async () => {
    try {
      const result = await executeCallFn();
      console.log(`[GeminiService] [REQ #${currentReqId}] Completed successfully.`);
      return result;
    } catch (err) {
      console.error(`[GeminiService] [REQ #${currentReqId}] Failed with error:`, err);
      throw err;
    } finally {
      inFlightRequests.delete(key);
    }
  })();

  inFlightRequests.set(key, promise);
  return promise;
};


// Helper to clean response and parse JSON safely
const parseJsonFromResponse = (text) => {
  try {
    // Gemini with responseMimeType: 'application/json' returns direct stringified JSON
    return JSON.parse(text);
  } catch (e) {
    console.error('Initial JSON parse failed, attempting string cleanup:', e);
    try {
      // Fallback: extract JSON if it was returned inside markdown fence blocks
      const jsonMatch = text.match(/```json\s*([\s\S]*?)\s*```/) || text.match(/{[\s\S]*}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[1] || jsonMatch[0]);
      }
      throw new Error('No json matching block found', { cause: e });
    } catch (err) {
      console.error('All JSON extraction attempts failed. Raw response was:', text);
      throw new Error('Could not parse JSON response from Gemini API.', { cause: err });
    }
  }
};

// ==========================================
// MOCK DATA GENERATOR (Fallback for Demo Mode)
// ==========================================
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getMockResumeAnalysis = (resumeName) => {
  console.log(`Generating mock analysis for: ${resumeName}`);
  return {
    score: 72,
    strengths: [
      'Strong React.js and JavaScript foundation.',
      'Good understanding of database concepts and Supabase integration.',
      'Includes clear sections for experience, education, and links to GitHub.'
    ],
  missingSkills: [
    'Tailwind CSS configuration and custom styling',
    'State management solutions (like Redux or Zustand)',
    'Unit Testing (Jest, React Testing Library)',
    'TypeScript knowledge'
  ],
  suggestions: [
    'Incorporate TypeScript to show capability in building enterprise applications.',
    'Add links to live demo deployments for all projects mentioned.',
    'Rewrite experience bullets to focus on metrics and achievements rather than simple tasks (e.g., Use "Optimized load time by 30%" instead of "Worked on optimization").'
  ],
  projects: [
    {
      title: 'TypeScript Task Manager',
      tech: 'TypeScript, React, Tailwind CSS',
      description: 'Build a drag-and-drop kanban board to learn TypeScript types and Framer Motion layout animations.'
    },
    {
      title: 'E-commerce Redux Store',
      tech: 'React, Redux Toolkit, Tailwind',
      description: 'Implement complex state management, cart flows, and local storage synchronization.'
    }
  ],
  certifications: [
    'Meta Front-End Developer Professional Certificate (Coursera)',
    'Responsive Web Design Certification (freeCodeCamp)'
  ],
  atsFeedback: 'Your resume format is readable by standard ATS scanners. However, it lacks action verbs in experience descriptions and does not contain keywords associated with automated testing tools.'
}
};

const getMockSkillGap = (role) => {
  console.log(`Generating mock skill gap for role: ${role}`);
  return {
    existingSkills: ['JavaScript', 'HTML/CSS', 'React.js', 'SQL', 'Git'],
    missingSkills: ['TypeScript', 'Node.js/Express', 'Docker', 'Jest/Testing', 'System Design'],
    prioritySkills: ['TypeScript', 'Node.js/Express'],
    learningRecommendations: [
      { skill: 'TypeScript', resource: 'TypeScript Deep Dive book & official docs', duration: '2 weeks' },
      { skill: 'Node.js/Express', resource: 'The Complete Node.js Developer Course (Udemy)', duration: '3 weeks' },
      { skill: 'Jest/Testing', resource: 'Testing JavaScript by Kent C. Dodds', duration: '1 week' }
    ]
  };
};

const getMockInterviewQuestions = (role, company) => [
  {
    id: 1,
    category: 'Technical',
    question: `Explain how React virtual DOM works, and how reconciliation handles rendering updates.`,
    difficulty: 'Medium',
    answer: 'React creates an in-memory Virtual DOM. When state changes, a new virtual DOM is generated. React compares it with the previous virtual DOM using a diffing algorithm (Reconciliation). Only the differences are updated in the real DOM, reducing layout thrashing and enhancing speed.',
    tips: 'Mention the diffing algorithm complexity O(n) due to assumptions React makes about keys and component types.'
  },
  {
    id: 2,
    category: 'Company-Specific',
    question: `Why do you want to join ${company || 'our company'}, and how do you align with our core values?`,
    difficulty: 'Easy',
    answer: 'Align your answer with the company\'s mission statement. Talk about specific client stories, technologies they use, and show excitement to learn in a structured corporate environment.',
    tips: `Read up on ${company || 'the company'}'s recent news releases or blog posts before the interview.`
  },
  {
    id: 3,
    category: 'HR',
    question: 'Tell me about a time you faced a difficult conflict during a project and how you resolved it.',
    difficulty: 'Medium',
    answer: 'Use the STAR method (Situation, Task, Action, Result). Focus on communication, empathy, and active listening, leading to a compromise that met project milestones.',
    tips: 'Avoid blaming teammates. Focus on collaboration and professional problem-solving.'
  },
  {
    id: 4,
    category: 'Aptitude',
    question: 'A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train in km/hr.',
    difficulty: 'Easy',
    answer: 'Speed = Distance / Time = 120m / 6s = 20 m/s. To convert m/s to km/hr, multiply by 18/5. So, Speed = 20 * 18/5 = 72 km/hr.',
    tips: 'Remember the conversion ratio: 1 m/s = 3.6 km/hr (or multiply by 18/5).'
  }
];

const getMockRoadmap = (goal) => {
  console.log(`Generating mock roadmap for: ${goal}`);
  return {
    months: [
      {
        month: 'Month 1: Fundamentals & Typing',
        topics: ['Advanced JavaScript ES6+', 'Modern CSS & Tailwind CSS layout mechanics', 'TypeScript Basics'],
        project: 'Build a responsive personal developer portfolio using Tailwind v4.',
        certification: 'Meta Front-End Certificate - Section 1'
      },
      {
        month: 'Month 2: Core Stack Mastery',
        topics: ['React Hooks & Context', 'State Management (Zustand/Redux)', 'Routing (React Router v6)'],
        project: 'Create a collaborative task manager with real-time updates using Supabase.',
        certification: 'Supabase Developer Foundations'
      },
      {
        month: 'Month 3: Deployment & Placement Prep',
        topics: ['Testing basics with Vitest', 'CI/CD Pipelines (GitHub Actions)', 'Data Structures (Trees, Graphs, Sorting)'],
        project: 'Develop a mock interview preparation simulator with chat history.',
        certification: 'AWS Certified Cloud Practitioner'
      }
    ],
    recommendedTechnologies: ['React', 'TypeScript', 'Tailwind CSS', 'Vite', 'Supabase', 'Node.js'],
    recommendedCertifications: ['AWS Cloud Practitioner', 'Oracle Certified Java SE Developer', 'Google Associate Cloud Engineer'],
    placementRoadmap: 'Apply to mock interviews -> Prepare DSA daily on LeetCode -> Build 3 major portfolio projects -> Build LinkedIn presence.'
  };
};

const getMockProjectRecommendations = (goal) => {
  console.log(`Generating mock projects for career goal: ${goal}`);
  return [
    {
      title: 'AI Smart Resume Enhancer',
      description: 'A platform that parses user resumes and suggests optimizations tailored to specific job listings.',
      technologies: ['React.js', 'Tailwind CSS', 'Supabase Auth', 'Gemini API'],
      features: ['Resume editing interface', 'ATS keywords highlighting', 'PDF generation'],
      difficulty: 'Intermediate',
      resumeValue: 'High - Demonstrates AI API integration, file parsing, and state management skills.'
    },
    {
      title: 'Real-Time Career Forum',
      description: 'A social discussion forum for career guidance where users can post questions, upvote answers, and message mentors.',
      technologies: ['React.js', 'Vite', 'Supabase Database', 'Framer Motion'],
      features: ['Real-time posts feed', 'Nested comments system', 'Upvote/downvote scores'],
      difficulty: 'Advanced',
      resumeValue: 'Very High - Showcases real-time data streaming, database relationships, and advanced UI animations.'
    }
  ];
};

// ==========================================
// INTERVIEW SIMULATOR MOCK HELPERS
// ==========================================
const getMockNextInterviewQuestion = (role, company, history = [], lastAnswerEvaluation = null) => {
  const qNum = history.length + 1;
  if (qNum > 5) {
    return {
      isConcluded: true,
      question: "Thank you! The interview session has concluded. We are compiling your scores and weak areas...",
      category: "General",
      tips: "",
      questionNumber: qNum
    };
  }

  const technicalQuestions = {
    'Software Engineer': 'Explain the difference between process and thread. How do they share memory?',
    'Java Developer': 'What is the difference between fail-fast and fail-safe iterators in Java? Provide examples.',
    'Full Stack Developer': 'What is the role of virtual DOM in React, and how does it compare to direct DOM manipulation in performance?',
    'Frontend Developer': 'Explain JavaScript Event Loop. How do microtasks and macrotasks queues behave?',
    'Backend Developer': 'How do you design a database schema to handle high concurrent writes? Mention locking or replication strategies.',
    'Data Analyst': 'What is the difference between INNER JOIN, LEFT JOIN, and RIGHT JOIN in SQL? Give a scenario for each.',
    'AI Engineer': 'Explain how gradient descent works in neural networks. What are the common issues like vanishing gradient?',
    'DevOps Engineer': 'Describe the CI/CD pipeline you would set up for a containerized Node.js application deploying to Kubernetes.'
  };

  const hrQuestions = [
    `Why do you want to work for ${company || 'our company'}?`,
    'Tell me about a time you faced a difficult conflict during a project and how you resolved it.',
    'What are your greatest strengths and weaknesses?',
    'Where do you see yourself in 5 years?'
  ];

  const aptitudeQuestions = [
    'A train 120m long passes a telegraph post in 6 seconds. Find the speed of the train in km/hr.',
    'If 12 men can build a wall in 20 days, how many days will it take 8 men to build the same wall?',
    'A father is three times as old as his son. In 12 years, he will be twice as old as his son. What are their current ages?',
    'In a class of 60 students, 40% are girls. How many boys are there in the class?'
  ];

  let question = '';
  let category = '';
  let tips = '';

  if (qNum === 1 || qNum === 2) {
    category = 'Technical';
    question = qNum === 1 && technicalQuestions[role] 
      ? technicalQuestions[role]
      : `Can you explain the lifetime of a typical web request, from typing a URL in the browser to page load?`;
    tips = 'Focus on explaining core principles clearly, using precise technical terms. Explain DNS, TCP, and page rendering.';
  } else if (qNum === 3) {
    category = company ? 'Company-Specific' : 'Technical';
    question = company ? hrQuestions[0] : 'Explain how transaction isolation levels work in databases, and the problems they solve.';
    tips = company ? `Research ${company}'s tech stack, values, and products. Align your skills with their growth.` : 'Mention dirty reads, non-repeatable reads, phantom reads, and SERIALIZABLE isolation.';
  } else if (qNum === 4) {
    category = 'Aptitude';
    question = aptitudeQuestions[Math.floor(Math.random() * aptitudeQuestions.length)];
    tips = 'Show your logical reasoning. Break down the formula or calculation step-by-step.';
  } else {
    category = 'HR';
    question = hrQuestions[1];
    tips = 'Use the STAR method: Situation, Task, Action, Result. Highlight collaboration and professional attitude.';
  }

  return {
    isConcluded: false,
    question,
    category,
    tips,
    questionNumber: qNum
  };
};

const getMockAnswerEvaluation = (question, answer, difficulty) => {
  const answerLength = (answer || '').trim().length;
  if (answerLength < 15) {
    return {
      score: 3,
      technical: 2,
      communication: 4,
      confidence: 3,
      problemSolving: 3,
      feedback: {
        technical: 'Answer is too brief and lacks technical terms.',
        communication: 'Too short to assess communication effectiveness.',
        confidence: 'Lacks detail, showing hesitation or lack of readiness.',
        problemSolving: 'No problem-solving structure or approach was described.'
      },
      suggestions: [
        'Elaborate more on the technical concepts involved in the question.',
        'Use standard frameworks like STAR (Situation, Task, Action, Result) to expand your answer.',
        'Include real-world examples or projects where you applied these concepts.'
      ]
    };
  }

  const baseScore = Math.min(10, Math.max(5, Math.floor(Math.random() * 3) + 7));
  return {
    score: baseScore,
    technical: Math.min(10, baseScore + (Math.random() > 0.5 ? 1 : 0)),
    communication: Math.min(10, baseScore + 1),
    confidence: Math.min(10, baseScore),
    problemSolving: Math.min(10, baseScore - 1),
    feedback: {
      technical: 'Demonstrated good theoretical knowledge of the topic, mentioning appropriate keywords.',
      communication: 'Answer was structured clearly, expressing concepts with minimal hesitation.',
      confidence: 'Delivered answer in a professional tone, showing confidence in core competencies.',
      problemSolving: 'Structured the solution logically and addressed potential constraints.'
    },
    suggestions: [
      'Mention micro-optimizations or trade-offs between different solutions.',
      'Dive deeper into architectural patterns or design choices if applicable.',
      'Continue practicing timed speaking to further eliminate minor speech fillers.'
    ]
  };
};

const getMockSTARGuidance = (category, question) => {
  return {
    situation: "During my final year project, our team faced a major delay because two members had conflicting opinions on the tech stack.",
    task: "As the project lead, my task was to resolve the conflict and realign the team to meet our upcoming sprint deadline.",
    action: "I scheduled a structured meeting where both sides presented their architectures, analyzed pros/cons of both frameworks objectively, and agreed on a hybrid approach that satisfied both needs.",
    result: "We resolved the tension, completed the project 3 days ahead of the deadline, and achieved an A grade.",
    idealAnswer: "To answer behavioral questions effectively: 1) Describe a specific situation. 2) Detail the task or challenge. 3) Explain your direct actions. 4) Conclude with measurable positive results."
  };
};

const getMockAptitudeQuestion = (topic, difficulty) => {
  const pool = {
    'Quantitative': [
      {
        question: "A person crosses a 600m long street in 5 minutes. What is his speed in km/hr?",
        options: ["3.6 km/hr", "7.2 km/hr", "8.4 km/hr", "10 km/hr"],
        answer: "7.2 km/hr",
        explanation: "Distance = 600 m, Time = 5 mins = 300 secs. Speed = 600/300 = 2 m/s. In km/hr: 2 * (18/5) = 7.2 km/hr."
      },
      {
        question: "The average of 5 consecutive odd numbers is 61. What is the difference between the highest and lowest numbers?",
        options: ["4", "8", "6", "10"],
        answer: "8",
        explanation: "Let numbers be x, x+2, x+4, x+6, x+8. Average is x+4 = 61. So x = 57. Highest is 65. Difference: 65 - 57 = 8."
      }
    ],
    'Logical': [
      {
        question: "Look at this series: 2, 1, (1/2), (1/4), ... What number should come next?",
        options: ["(1/3)", "(1/8)", "(2/8)", "(1/16)"],
        answer: "(1/8)",
        explanation: "This is a simple division series; each number is one-half of the previous number."
      }
    ],
    'Verbal': [
      {
        question: "Choose the word which is most nearly OPPOSITE in meaning to the word: ENORMOUS",
        options: ["Soft", "Tiny", "Weak", "Average"],
        answer: "Tiny",
        explanation: "Enormous means huge or vast. The opposite is tiny."
      }
    ]
  };

  const list = pool[topic] || pool['Quantitative'];
  return list[Math.floor(Math.random() * list.length)];
};

const getMockWeakAreaPlan = (history) => {
  return {
    weakTopics: [
      {
        topic: "Database Concurrency Control",
        gapAnalysis: "Struggled to explain transaction isolation levels and database locking mechanics.",
        recommendation: "Review ACID properties, read up on Postgres/MySQL MVCC mechanisms."
      },
      {
        topic: "Time & Work (Aptitude)",
        gapAnalysis: "Took longer than average to compute relative efficiency equations.",
        recommendation: "Practice 10-15 time-and-work problems using shortcut formulas."
      }
    ],
    resources: [
      {
        name: "Designing Data-Intensive Applications (Book)",
        url: "https://www.oreilly.com/library/view/designing-data-intensive-applications/9781491903063/",
        type: "Book"
      },
      {
        name: "GeeksforGeeks Aptitude Preparation Guide",
        url: "https://www.geeksforgeeks.org/quantitative-aptitude-gfg/",
        type: "Website"
      }
    ],
    roadmap: [
      {
        phase: "Week 1: Core Theory Revision",
        focus: "Revisit database indexes, transactions, and algorithms",
        actionItems: ["Read database locking chapters", "Solve 5 Medium SQL challenges"]
      },
      {
        phase: "Week 2: Mock & Practice",
        focus: "Simulate pressure with timer exercises",
        actionItems: ["Do 3 timed verbal & quant mock sets", "Write down STAR answers for top 10 HR questions"]
      }
    ]
  };
};

// ==========================================
// GEMINI API CALL FUNCTIONS
// ==========================================

export const geminiService = {
  // 1. General Career Chat Assistant
  chat: async (message, history = []) => {
    await delay(1200); // UI loading state demonstration
    const model = getModel();
    
    if (!model) {
      // Mock Response for Chat
      const lowercase = message.toLowerCase();
      if (lowercase.includes('resume')) {
        return 'To improve your resume, focus on adding quantitative achievements. Instead of writing "built a website," write "implemented React optimizations that reduced load time by 30% and boosted conversions by 15%." Would you like me to recommend some projects to add to your resume?';
      }
      if (lowercase.includes('interview')) {
        return 'Interview preparation requires mastery of both technical and behavioral questions. Practice explaining technical concepts like closures or database indexes using the STAR method (Situation, Task, Action, Result). Which company interview are you preparing for?';
      }
      return `This is a simulated AI response. Career guidance is essential: focus on mastering frontend concepts like React, Tailwind, and backend integrations like Supabase. Let me know if you want to generate a personalized learning roadmap!`;
    }

    const formattedHistory = [];
    let nextExpectedRole = 'user';

    for (const h of history) {
      const role = h.sender === 'user' ? 'user' : 'model';
      // Only append if it alternates correctly
      if (role === nextExpectedRole) {
        formattedHistory.push({
          role,
          parts: [{ text: h.message }]
        });
        nextExpectedRole = role === 'user' ? 'model' : 'user';
      }
    }

    // If history ends up starting with a model message, strip it to satisfy "First content should be with role 'user'"
    if (formattedHistory.length > 0 && formattedHistory[0].role !== 'user') {
      formattedHistory.shift();
    }

    const executeCall = async () => {
      const apiKey = getApiKey();
      const rawModel = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: 'gemini-2.5-flash' });
      
      let replyText = '';
      if (formattedHistory.length > 0) {
        const chatObj = rawModel.startChat({
          history: formattedHistory
        });
        const result = await chatObj.sendMessage(message);
        replyText = result.response.text();
      } else {
        // Fallback to direct content generation if history is empty or invalid
        const result = await rawModel.generateContent(message);
        replyText = result.response.text();
      }
      return replyText;
    };

    try {
      const cacheKey = `chat-${message}-${JSON.stringify(formattedHistory)}`;
      return await executeWithThrottlingAndLogging('chat', cacheKey, executeCall);
    } catch (error) {
      console.error('Gemini Chat failed:', error);
      const isQuotaExceeded = error?.message?.includes('Quota exceeded') || error?.status === 429;
      if (isQuotaExceeded) {
        return `⚠️ [Gemini API Quota Exceeded] The API key is valid, but the free tier quota has been fully exhausted. Please try again in 1 minute, or request/upgrade your key limits at Google AI Studio. Detailed error: ${error.message}`;
      }
      return `⚠️ [Gemini API Error] (${error.message || error})`;
    }
  },

  // 2. Resume Content Analyzer
  analyzeResume: async (resumeText, filename = 'resume.pdf') => {
    await delay(2000);
    const model = getModel();
    if (!model) return getMockResumeAnalysis(filename);

    const prompt = `
      Analyze this resume text and evaluate its quality.
      Resume text:
      "${resumeText}"
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "score": number (0 to 100),
        "strengths": string[],
        "missingSkills": string[],
        "suggestions": string[],
        "projects": [{"title": "string", "tech": "string", "description": "string"}],
        "certifications": string[],
        "atsFeedback": "string"
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini Resume Analysis failed:', error);
      return getMockResumeAnalysis(filename);
    }
  },

  // 3. Skill Gap Analyzer
  analyzeSkillGap: async (targetRole, currentSkills = []) => {
    await delay(1800);
    const model = getModel();
    if (!model) return getMockSkillGap(targetRole);

    const prompt = `
      Analyze the skill gap for the role "${targetRole}" based on the user's current skills: [${currentSkills.join(', ')}].
      Compare current skills vs required skills.
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "existingSkills": string[],
        "missingSkills": string[],
        "prioritySkills": string[] (skills they must learn immediately),
        "learningRecommendations": [{"skill": "string", "resource": "string", "duration": "string"}]
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini Skill Gap failed:', error);
      return getMockSkillGap(targetRole);
    }
  },

  // 4. Interview Preparation Module
  generateInterviewQuestions: async (role, company = '') => {
    await delay(1800);
    const model = getModel();
    if (!model) return getMockInterviewQuestions(role, company);

    const prompt = `
      Generate a set of 4 realistic interview questions for a candidate seeking the role of "${role}" ${company ? `at the company "${company}"` : ''}.
      Create a mix of HR, Technical, Aptitude, and Company-Specific questions.
      
      Respond STRICTLY in JSON format with a root array of objects. Format:
      [
        {
          "id": number,
          "category": "HR" | "Technical" | "Aptitude" | "Company-Specific",
          "question": "string",
          "difficulty": "Easy" | "Medium" | "Hard",
          "answer": "string (sample model answer)",
          "tips": "string"
        }
      ]
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini Interview Prep failed:', error);
      return getMockInterviewQuestions(role, company);
    }
  },

  // 5. Career Roadmap Generator
  generateRoadmap: async (careerGoal) => {
    await delay(2200);
    const model = getModel();
    if (!model) return getMockRoadmap(careerGoal);

    const prompt = `
      Create a structured 3-month preparation and learning roadmap for a student aiming to become a "${careerGoal}".
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "months": [
          {
            "month": "string (e.g. Month 1: Core Fundamentals)",
            "topics": string[],
            "project": "string",
            "certification": "string"
          }
        ],
        "recommendedTechnologies": string[],
        "recommendedCertifications": string[],
        "placementRoadmap": "string (general placement preparation checklist)"
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini Roadmap failed:', error);
      return getMockRoadmap(careerGoal);
    }
  },

  // 6. Project Recommendation Engine
  recommendProjects: async (careerGoal, currentSkills = []) => {
    await delay(1500);
    const model = getModel();
    if (!model) return getMockProjectRecommendations(careerGoal);

    const prompt = `
      Generate 2 high-value project recommendations for a candidate seeking to become a "${careerGoal}".
      Tailor suggestions considering their current skills: [${currentSkills.join(', ')}].
      
      Respond STRICTLY in JSON format with a root array of objects:
      [
        {
          "title": "string",
          "description": "string",
          "technologies": string[],
          "features": string[],
          "difficulty": "Beginner" | "Intermediate" | "Advanced",
          "resumeValue": "string (why it looks good on a resume)"
        }
      ]
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini Project Recommendation failed:', error);
      return getMockProjectRecommendations(careerGoal);
    }
  },

  // 7. generateMockInterviewQuestion
  generateMockInterviewQuestion: async (role, company, history = [], lastAnswerEvaluation = null) => {
    await delay(1200);
    const model = getModel();
    if (!model) return getMockNextInterviewQuestion(role, company, history, lastAnswerEvaluation);

    const qNum = history.length + 1;
    if (qNum > 5) {
      return {
        isConcluded: true,
        question: "Thank you! The interview session has concluded. We are compiling your scores and weak areas...",
        category: "General",
        tips: "",
        questionNumber: qNum
      };
    }

    const historyPromptString = history.length > 0 
      ? `Previous questions and candidate answers in this session:
         ${JSON.stringify(history, null, 2)}`
      : 'This is the first question of the interview.';

    const lastEvalPromptString = lastAnswerEvaluation 
      ? `The evaluation of the candidate's last answer was:
         ${JSON.stringify(lastAnswerEvaluation, null, 2)}`
      : '';

    const prompt = `
      You are conducting a professional mock job interview.
      Target Role: "${role}"
      Target Company: "${company || 'General'}"
      Current Question Number: ${qNum} (Out of 5 total)
      
      ${historyPromptString}
      ${lastEvalPromptString}
      
      Generate the NEXT interview question.
      Rules:
      1. Keep the question professional, highly realistic, and aligned to the target role.
      2. If qNum = 1 or 2, make it a "Technical" question.
      3. If qNum = 3, make it "Company-Specific" if a company is provided, or another "Technical" / "System Design" question.
      4. If qNum = 4, make it a logical/quantitative "Aptitude" question.
      5. If qNum = 5, make it a behavioral "HR" question.
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "isConcluded": false,
        "question": "string",
        "category": "Technical" | "HR" | "Aptitude" | "Company-Specific",
        "tips": "string (brief helpful tip for answering)",
        "questionNumber": ${qNum}
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini generateMockInterviewQuestion failed:', error);
      return getMockNextInterviewQuestion(role, company, history, lastAnswerEvaluation);
    }
  },

  // 8. evaluateInterviewAnswer
  evaluateInterviewAnswer: async (question, answer, difficulty = 'Medium') => {
    await delay(1200);
    const model = getModel();
    if (!model) return getMockAnswerEvaluation(question, answer, difficulty);

    const prompt = `
      Evaluate the candidate's response to the following interview question.
      Question: "${question}"
      Candidate Answer: "${answer}"
      Difficulty: "${difficulty}"
      
      Evaluate the response based on four criteria: Technical accuracy, Communication quality, Confidence level, and Problem-Solving approach.
      Score each category out of 10.
      Provide constructive feedback for each criteria.
      Calculate an overall score out of 10.
      Provide 2-3 specific suggestions for improvement.
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "score": number (overall score out of 10),
        "technical": number (out of 10),
        "communication": number (out of 10),
        "confidence": number (out of 10),
        "problemSolving": number (out of 10),
        "feedback": {
          "technical": "string",
          "communication": "string",
          "confidence": "string",
          "problemSolving": "string"
        },
        "suggestions": string[]
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini evaluateInterviewAnswer failed:', error);
      return getMockAnswerEvaluation(question, answer, difficulty);
    }
  },

  // 9. generateSTARGuidance
  generateSTARGuidance: async (category, question) => {
    await delay(1000);
    const model = getModel();
    if (!model) return getMockSTARGuidance(category, question);

    const prompt = `
      Provide high-quality interview answer guidance using the STAR methodology (Situation, Task, Action, Result) for the following question.
      Category: "${category}"
      Question: "${question}"
      
      Structure the ideal response highlighting what a strong candidate would describe.
      Also formulate a complete model "idealAnswer".
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "situation": "string (ideal Situation to describe)",
        "task": "string (ideal Task or challenge to detail)",
        "action": "string (specific Action steps a candidate should show)",
        "result": "string (expected positive Result/metrics)",
        "idealAnswer": "string (a complete professional sample answer combining these aspects)"
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini generateSTARGuidance failed:', error);
      return getMockSTARGuidance(category, question);
    }
  },

  // 10. generateAptitudeTrainerQuestion
  generateAptitudeTrainerQuestion: async (topic, difficulty = 'Medium') => {
    await delay(1000);
    const model = getModel();
    if (!model) return getMockAptitudeQuestion(topic, difficulty);

    const prompt = `
      Generate a single high-quality aptitude test question on the topic "${topic}" with difficulty level "${difficulty}".
      The question must be multiple-choice with 4 distinct options.
      Identify the correct answer, and write a detailed step-by-step mathematical or logical explanation.
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "question": "string",
        "options": ["string", "string", "string", "string"],
        "answer": "string (must match exactly one of the options)",
        "explanation": "string (detailed step-by-step explanation)"
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini generateAptitudeTrainerQuestion failed:', error);
      return getMockAptitudeQuestion(topic, difficulty);
    }
  },

  // 11. generateWeakAreaPlan
  generateWeakAreaPlan: async (history) => {
    await delay(1500);
    const model = getModel();
    if (!model) return getMockWeakAreaPlan(history);

    const prompt = `
      Based on the candidate's performance across these interview questions and evaluations, perform a weak area diagnosis.
      Session history:
      ${JSON.stringify(history, null, 2)}
      
      Extract 2-3 specific topics or conceptual gaps where the candidate underperformed (low score or feedback mentions gap).
      Provide recommendations, learning resources (with name, a URL if relevant, and type), and a week-by-week personalized revision roadmap.
      
      Respond STRICTLY in JSON format with the following keys:
      {
        "weakTopics": [
          {
            "topic": "string",
            "gapAnalysis": "string",
            "recommendation": "string"
          }
        ],
        "resources": [
          {
            "name": "string",
            "url": "string",
            "type": "string"
          }
        ],
        "roadmap": [
          {
            "phase": "string",
            "focus": "string",
            "actionItems": string[]
          }
        ]
      }
    `;

    try {
      const result = await model.generateContent(prompt);
      return parseJsonFromResponse(result.response.text());
    } catch (error) {
      console.error('Gemini generateWeakAreaPlan failed:', error);
      return getMockWeakAreaPlan(history);
    }
  }
};

export default geminiService;
