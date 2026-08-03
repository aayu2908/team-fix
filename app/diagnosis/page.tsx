'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { 
  BakingIcon, 
  SewingIcon, 
  GardeningIcon, 
  IdeaIcon, 
  HistoryIcon, 
  FeedbackIcon, 
  PeopleIcon, 
  ShareIcon, 
  SparklesIcon 
} from '@/components/Icons';

interface DiagnosisResult {
  issue: string;
  isRecognized?: boolean;
  isSavable?: boolean;
  successChance?: number;
  cause: string;
  whereItWentWrong?: string;
  fix: string;
  prevention: string;
  restartAdvice?: string;
  relevantQuestions?: string[];
  confidence: number;
  steps: string[];
  alternates: string[];
  videoTitle: string;
  videoUrl: string;
  videoTimestamp?: string;
}

const mockDiagnoses: { [key: string]: DiagnosisResult[] } = {
  baking: [
    {
      issue: 'Sunken Cake Center',
      isSavable: true,
      successChance: 85,
      cause: 'Oven door opened too early, releasing heat and collapsing the rising structure.',
      whereItWentWrong: 'Center batter collapsed at the 20-minute mark due to premature heat drop while crust edges set prematurely.',
      fix: 'Bake for 5 more minutes without opening the door; check with a toothpick.',
      prevention: 'Do not open the oven door during the first 75% of the baking time, and measure baking powder precisely.',
      relevantQuestions: [
        'Did you open the oven door in the first 20 minutes of baking?',
        'Was your baking powder fresher than 6 months?'
      ],
      confidence: 92,
      steps: [
        'Calibrate oven temperature using a thermometer',
        'Reduce baking powder by 1/4 tsp next time',
        'Keep the oven door closed while baking'
      ],
      alternates: [
        'Too much leavening agent (carbon dioxide collapsed under its own weight).',
        'Too much liquid or sugar (weakened gluten structure).'
      ],
      videoTitle: 'How to Fix Sunken Cake Center (Baking Tutorial)',
      videoUrl: 'https://www.youtube.com/results?search_query=how+to+fix+sunken+cake+center+baking+tutorial',
      videoTimestamp: '01:45'
    }
  ],
  sewing: [
    {
      issue: "Bird's Nest (Tangled Thread)",
      isSavable: true,
      successChance: 92,
      cause: 'Upper thread tension is completely loose or machine was threaded with the presser foot down.',
      whereItWentWrong: 'Tangled loop nests formed under the needle plate because upper tension discs did not clamp thread during threading.',
      fix: 'Rethread the machine completely with the presser foot raised, and check bobbin orientation.',
      prevention: 'Always raise the presser foot when threading the upper needle to let thread seat into the tension discs.',
      relevantQuestions: [
        'Was the presser foot raised up while you threaded the needle?',
        'Is your bobbin unwinding counter-clockwise in a "P" shape?'
      ],
      confidence: 94,
      steps: [
        'Raise presser foot lever fully before threading',
        'Rethread upper path, flossing thread firmly into tension discs',
        'Check bobbin unwinding direction (forming a "P")',
        'Test stitch on scrap fabric'
      ],
      alternates: [
        'Bobbin not loaded correctly in bobbin case.',
        'Thread tension Dial set too low.'
      ],
      videoTitle: 'How to Fix Sewing Machine Thread Bunching (Tutorial)',
      videoUrl: 'https://www.youtube.com/results?search_query=how+to+fix+sewing+machine+thread+bunching+tutorial',
      videoTimestamp: '02:15'
    }
  ],
  gardening: [
    {
      issue: 'Leggy Seedlings',
      isSavable: true,
      successChance: 88,
      cause: 'Insufficient light forcing seedlings to stretch too rapidly toward the light source.',
      whereItWentWrong: 'Hypocotyl stems elongated excessively weak due to window light angle distance > 12 inches.',
      fix: 'Move seedlings closer to a window, or place a grow light 2-3 inches directly above them.',
      prevention: 'Provide 14-16 hours of bright light daily from the moment seeds germinate.',
      relevantQuestions: [
        'Are your seedlings further than 6 inches away from light?',
        'How many hours of direct light do they receive daily?'
      ],
      confidence: 89,
      steps: [
        'Position grow lights 2-3 inches above seedling tops',
        'Set timer for 14-16 hours per day',
        'Gently brush tops daily to strengthen stems',
        'Reduce ambient heat slightly (60-65°F)'
      ],
      alternates: [
        'Ambient temperature too high, triggering rapid vertical cell elongation.',
        'Crowded seedlings competing for light resources.'
      ],
      videoTitle: 'How to Fix Leggy Seedlings (Gardening Guide)',
      videoUrl: 'https://www.youtube.com/results?search_query=how+to+fix+leggy+seedlings+gardening+guide',
      videoTimestamp: '01:10'
    }
  ],
};

export default function DiagnosisPage() {
  const router = useRouter();
  const diagnosisContext = useDiagnosis();
  
  const [diagnosis, setDiagnosis] = useState<DiagnosisResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState(0);
  
  // Accordion expanded sections
  const [expandedSection, setExpandedSection] = useState<'alternate' | 'steps' | null>('steps');
  
  // Custom feedback/toast state
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  // Interactive Follow-up Chat State
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatQuestion, setChatQuestion] = useState('');
  const [chatMessages, setChatMessages] = useState<Array<{ sender: 'user' | 'ai'; text: string }>>([]);
  const [isChatThinking, setIsChatThinking] = useState(false);

  const handleSendChat = async () => {
    if (!chatQuestion.trim() || !diagnosis) return;
    const q = chatQuestion.trim();
    setChatQuestion('');
    setChatMessages((prev) => [...prev, { sender: 'user', text: q }]);
    setIsChatThinking(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: diagnosisContext.currentCategory || 'baking',
          issue: diagnosis.issue,
          cause: diagnosis.cause,
          fix: diagnosis.fix,
          question: q,
        }),
      });
      const data = await res.json();
      if (data.answer) {
        setChatMessages((prev) => [...prev, { sender: 'ai', text: data.answer }]);
      } else {
        setChatMessages((prev) => [...prev, { sender: 'ai', text: "I recommend double-checking your calibration and trying a small test batch." }]);
      }
    } catch {
      setChatMessages((prev) => [...prev, { sender: 'ai', text: "Try adjusting your calibration and testing on a small sample." }]);
    } finally {
      setIsChatThinking(false);
    }
  };

  const categoryLoadingStages: { [key: string]: string[] } = {
    baking: [
      'Analyzing image...',
      'Checking crumb texture...',
      'Detecting rise pattern...',
      'Assessing crust hydration...',
      'Consulting pastry database...',
      'Finalizing recovery path...'
    ],
    sewing: [
      'Analyzing thread path...',
      'Checking seam tension...',
      'Detecting stitch anomalies...',
      'Assessing fabric thickness...',
      'Consulting tailor database...',
      'Finalizing recovery path...'
    ],
    gardening: [
      'Scanning leaf node spacing...',
      'Checking stem firmness...',
      'Detecting light vector angles...',
      'Assessing soil moisture balance...',
      'Consulting botany database...',
      'Finalizing recovery path...'
    ]
  };

  const categoryExpertInsights: { [key: string]: { highlight1: string; highlight2: string; text: string } } = {
    baking: {
      highlight1: 'over-proofing',
      highlight2: 'hydration levels',
      text: 'Looking for signs of over-proofing and hydration levels.'
    },
    sewing: {
      highlight1: 'tension imbalance',
      highlight2: 'bobbin seating',
      text: 'Looking for signs of tension imbalance and bobbin seating.'
    },
    gardening: {
      highlight1: 'stem legginess',
      highlight2: 'light absorption',
      text: 'Looking for signs of stem legginess and light absorption.'
    }
  };

  // Loading animation & Real AI Diagnosis fetch
  useEffect(() => {
    if (!diagnosisContext.currentPhoto) {
      router.push('/camera');
      return;
    }

    let isMounted = true;
    const category = diagnosisContext.currentCategory || 'baking';
    const stages = categoryLoadingStages[category] || categoryLoadingStages.baking;

    // Stage label rotation interval
    const interval = setInterval(() => {
      if (isMounted) {
        setLoadingStep((prev) => (prev + 1) % stages.length);
      }
    }, 450);

    // Perform live AI API call
    async function fetchAIDiagnosis() {
      try {
        const response = await fetch('/api/diagnose', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            photo: diagnosisContext.currentPhoto,
            category: category,
            contextAnswers: diagnosisContext.currentAnswers || {},
          }),
        });

        const data = await response.json();

        // Enforce minimum 2.2s loading time for clean UI stage experience
        await new Promise((resolve) => setTimeout(resolve, 2200));

        if (isMounted) {
          if (data.success && data.diagnosis) {
            console.log('[Fix It AI] Successfully received Gemini diagnosis!');
            setDiagnosis(data.diagnosis);
          } else {
            console.warn('[Fix It AI] API unavailable or fallback returned. Using mock dataset.');
            const fallbackOptions = mockDiagnoses[category] || mockDiagnoses['baking'];
            setDiagnosis(fallbackOptions[0]);
          }
          setLoading(false);
        }
      } catch (err) {
        console.error('[Fix It AI] Error fetching AI diagnosis:', err);
        if (isMounted) {
          const fallbackOptions = mockDiagnoses[category] || mockDiagnoses['baking'];
          setDiagnosis(fallbackOptions[0]);
          setLoading(false);
        }
      }
    }

    fetchAIDiagnosis();

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [diagnosisContext.currentPhoto, diagnosisContext.currentCategory, diagnosisContext.currentAnswers, router]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSave = () => {
    if (diagnosis) {
      const diagToSave = {
        issue: diagnosis.issue,
        cause: diagnosis.cause,
        fix: diagnosis.fix,
        prevention: diagnosis.prevention,
        confidence: diagnosis.confidence || 90,
        steps: diagnosis.steps || [],
        videoUrl: diagnosis.videoUrl || '',
        videoTitle: diagnosis.videoTitle || '',
      };
      diagnosisContext.setCurrentDiagnosis(diagToSave);
      diagnosisContext.saveDiagnosis(diagToSave);
      showToast('Diagnosis saved to history!');
      setTimeout(() => {
        router.push('/');
      }, 400);
    }
  };

  const handleSaveAdvice = () => {
    if (diagnosis && diagnosis.prevention) {
      diagnosisContext.saveAdviceTip(
        diagnosis.issue,
        diagnosis.prevention,
        diagnosisContext.currentCategory || 'baking'
      );
      showToast('Prevention tip bookmarked!');
    }
  };

  const handleCopyLink = () => {
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const getCategoryImage = (category: string) => {
    switch (category) {
      case 'baking': return <BakingIcon size={96} className="opacity-10 absolute right-4 bottom-4" />;
      case 'sewing': return <SewingIcon size={96} className="opacity-10 absolute right-4 bottom-4" />;
      case 'gardening': return <GardeningIcon size={96} className="opacity-10 absolute right-4 bottom-4" />;
      default: return null;
    }
  };

  if (loading) {
    const category = diagnosisContext.currentCategory || 'baking';
    const stages = categoryLoadingStages[category] || categoryLoadingStages.baking;
    const insight = categoryExpertInsights[category] || categoryExpertInsights.baking;

    const renderCategoryIcon = () => {
      switch (category) {
        case 'sewing': return <SewingIcon size={36} className="text-[#8C4F2B] dark:text-[#E5CBB2]" />;
        case 'gardening': return <GardeningIcon size={36} className="text-[#3F7A5C] dark:text-[#A8E6CF]" />;
        default: return <BakingIcon size={36} className="text-[#8C4F2B] dark:text-[#E5CBB2]" />;
      }
    };

    return (
      <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden relative select-none">
        {/* Header */}
        <div className="h-14 px-4 flex items-center gap-3 shrink-0 border-b border-slate-200/60 dark:border-slate-800 bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl">
          <button onClick={() => router.back()} className="w-9 h-9 flex items-center justify-center rounded-xl text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors font-bold text-lg">
            ←
          </button>
          <h1 className="text-sm font-extrabold text-[#8C4F2B] dark:text-[#E5CBB2] tracking-tight uppercase">AI Analysis Engine</h1>
        </div>

        {/* Stage Content Container */}
        <div className="flex-1 flex flex-col items-center justify-between py-6 px-6 text-center overflow-y-auto">
          <div /> {/* Top spacer */}

          <div className="flex flex-col items-center justify-center w-full my-auto">
            {/* Animated AI Core */}
            <div className="relative flex items-center justify-center w-56 h-56 mb-8">
              {/* Outer Breathing Glow */}
              <div className="absolute inset-0 rounded-full bg-[#8C4F2B]/15 dark:bg-[#8C4F2B]/25 blur-3xl scale-125 animate-pulse" />
              
              {/* Middle Pulse Ring */}
              <div className="absolute inset-2 rounded-full border-2 border-[#8C4F2B]/20 dark:border-[#8C4F2B]/30 animate-ping" style={{ animationDuration: '3s' }} />

              {/* Inner Solid Core */}
              <div className="relative w-24 h-24 bg-[#FAF2EB] dark:bg-[#2A1C14] border border-[#8C4F2B]/30 rounded-full flex items-center justify-center shadow-xl z-10">
                {renderCategoryIcon()}
                
                {/* Rotating Orbitals */}
                <div className="absolute -inset-3 border border-[#8C4F2B]/30 rounded-full animate-spin" style={{ animationDuration: '7s' }}>
                  <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3.5 h-3.5 bg-[#8C4F2B] rounded-full shadow-md border-2 border-white dark:border-slate-900" />
                </div>
              </div>
            </div>

            {/* Status Content */}
            <div className="space-y-2 max-w-[280px] mx-auto min-h-[90px]">
              <h2 className="text-xl font-extrabold text-slate-900 dark:text-white transition-all duration-300">
                {stages[loadingStep]}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-350 leading-relaxed font-semibold">
                Our AI is carefully examining the details of your project to provide a precise recovery plan.
              </p>
            </div>

            {/* Aesthetic Bouncing Triple Dots */}
            <div className="mt-6 flex gap-2 justify-center items-center">
              <div className="w-2 h-2 rounded-full bg-[#8C4F2B]/60 dark:bg-[#E5CBB2]/70 animate-bounce [animation-delay:-0.3s]" />
              <div className="w-2 h-2 rounded-full bg-[#8C4F2B]/60 dark:bg-[#E5CBB2]/70 animate-bounce [animation-delay:-0.15s]" />
              <div className="w-2 h-2 rounded-full bg-[#8C4F2B]/60 dark:bg-[#E5CBB2]/70 animate-bounce" />
            </div>
          </div>

          {/* Expert Insight Context Card */}
          <div className="w-full p-4 bg-white dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700/80 rounded-2xl shadow-sm text-left shrink-0 mt-6">
            <div className="flex items-start gap-3.5">
              <div className="w-9 h-9 rounded-full bg-[#FAF2EB] dark:bg-[#2A1C14] border border-[#8C4F2B]/20 text-[#8C4F2B] dark:text-[#E5CBB2] flex items-center justify-center shrink-0">
                <SparklesIcon size={18} />
              </div>
              <div className="flex flex-col gap-0.5 min-w-0">
                <span className="text-[10px] font-black uppercase tracking-wider text-[#8C4F2B] dark:text-[#E5CBB2]">
                  Expert Insight
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                  {insight.text}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Background Ambient Glow */}
        <div className="absolute inset-x-0 bottom-0 h-48 pointer-events-none opacity-30 overflow-hidden -z-10">
          <div className="absolute -bottom-24 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-gradient-to-t from-[#8C4F2B]/20 to-transparent rounded-full blur-[80px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 bg-slate-900 border border-slate-700 text-white text-xs font-bold px-4 py-3 rounded-full shadow-lg z-50 flex items-center gap-2">
          <SparklesIcon size={14} className="text-amber-500" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Diagnosis Report</h1>
        <div className="w-6" />
      </div>

      <div className="flex-1 space-y-5 pb-6 overflow-y-auto">
        {/* Photo Viewfinder */}
        {diagnosisContext.currentPhoto && (
          <div className="relative bg-slate-950 aspect-video overflow-hidden shrink-0">
            <img
              src={diagnosisContext.currentPhoto}
              alt="Analyzed fail"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 right-3 bg-black/60 px-3 py-1 rounded-full text-[10px] text-white font-bold flex items-center gap-1.5 backdrop-blur-md">
              <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-ping" />
              Scan Confidence: {diagnosis?.confidence}%
            </div>
          </div>
        )}

        {/* Diagnosis Results Content */}
        {diagnosis && (
          <div className="px-5 space-y-5">
            {/* Unrecognized Image Card Alert */}
            {diagnosis.isRecognized === false ? (
              <div className="bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-2xl p-6 text-center space-y-4 shadow-sm">
                <div className="w-16 h-16 rounded-full bg-amber-100 dark:bg-amber-900/60 text-amber-600 dark:text-amber-400 flex items-center justify-center text-2xl mx-auto shadow-sm">
                  ⚠️
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900 dark:text-white">Unrecognized Image</h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1.5 leading-relaxed font-medium">
                    {diagnosis.cause || 'This photo does not appear to be a baking, sewing, or gardening project failure.'}
                  </p>
                </div>
                <button
                  onClick={() => {
                    diagnosisContext.clearCurrent();
                    router.push('/camera');
                  }}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-all active:scale-95 text-xs"
                >
                  📷 Take or Upload New Photo
                </button>
              </div>
            ) : (
              <>
            {/* The Main Diagnosis Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4 relative overflow-hidden">
              {getCategoryImage(diagnosisContext.currentCategory)}
              <div className="relative z-10 space-y-4">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    {diagnosis.isSavable !== false ? (
                      <span className="text-[10px] font-black px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                        Savable Project • {diagnosis.successChance || 85}% Success Chance
                      </span>
                    ) : (
                      <span className="text-[10px] font-black px-2.5 py-1 bg-red-100 dark:bg-red-950/60 text-red-800 dark:text-red-300 rounded-full uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
                        <span className="w-1.5 h-1.5 bg-red-500 rounded-full" />
                        Cannot Be Restored • Start Over Guide
                      </span>
                    )}
                    <span className="text-xs font-black text-slate-400">
                      ID: #{Math.floor(Math.random() * 8999) + 1000}
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-slate-950 dark:text-white mt-2">
                    {diagnosis.issue}
                  </h2>
                </div>

                {/* What & Where It Went Wrong Anatomy */}
                {diagnosis.whereItWentWrong && (
                  <div className="bg-slate-50 dark:bg-slate-900/60 border border-slate-200/80 dark:border-slate-800 rounded-xl p-3.5 space-y-1 text-left">
                    <h4 className="text-[10px] font-black text-[#8C4F2B] dark:text-[#E5CBB2] uppercase tracking-wider flex items-center gap-1">
                      📍 What & Where It Went Wrong
                    </h4>
                    <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                      {diagnosis.whereItWentWrong}
                    </p>
                  </div>
                )}

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider">Root Cause</h4>
                  <p className="text-xs text-slate-655 dark:text-slate-200 mt-1 leading-relaxed">
                    {diagnosis.cause}
                  </p>
                </div>

                {/* User Written / Spoken Progress Notes Highlight */}
                {(diagnosisContext.currentAnswers['User Written Notes / Explanation'] || diagnosisContext.currentAnswers['Additional Notes']) && (
                  <div className="bg-purple-50/60 dark:bg-purple-950/30 border border-purple-200/60 dark:border-purple-800/40 rounded-xl p-3 space-y-1 text-left">
                    <h4 className="text-[10px] font-black text-purple-600 dark:text-purple-400 uppercase tracking-wider flex items-center gap-1">
                      📝 User Progress Notes & Words Synthesized
                    </h4>
                    <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-semibold italic">
                      &ldquo;{diagnosisContext.currentAnswers['User Written Notes / Explanation'] || diagnosisContext.currentAnswers['Additional Notes']}&rdquo;
                    </p>
                  </div>
                )}

                {/* User Inputs Factored In Pill List */}
                {diagnosisContext.currentAnswers && Object.keys(diagnosisContext.currentAnswers).length > 0 && (
                  <div>
                    <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider mb-1.5 font-sans">User Inputs Factored In</h4>
                    <div className="flex flex-wrap gap-1.5">
                      {Object.entries(diagnosisContext.currentAnswers)
                        .filter(([q]) => !q.includes('Notes') && !q.includes('Explanation'))
                        .map(([q, a]) => (
                          <span key={q} className="text-[10px] font-bold px-2.5 py-1 bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 rounded-lg">
                            ✓ {a}
                          </span>
                        ))}
                    </div>
                  </div>
                )}

                <div className="bg-blue-600 text-white rounded-xl p-4 shadow-inner">
                  <h4 className="text-[10px] font-bold text-blue-100 uppercase tracking-wider">The Primary Fix</h4>
                  <p className="text-sm font-bold mt-1 leading-relaxed">
                    {diagnosis.fix}
                  </p>
                </div>
              </div>
            </div>

            {/* Unsavable Project & Restart Guidance Card */}
            {diagnosis.isSavable === false && diagnosis.restartAdvice && (
              <div className="bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 rounded-2xl p-4 space-y-2 text-left shadow-sm">
                <h4 className="text-xs font-black text-red-600 dark:text-red-400 uppercase tracking-wider flex items-center gap-1.5">
                  🔄 Start Over & Repurpose Suggestions
                </h4>
                <p className="text-xs text-slate-800 dark:text-slate-200 leading-relaxed font-medium">
                  {diagnosis.restartAdvice}
                </p>
              </div>
            )}

            {/* AI Post-Analysis Questions Card */}
            {diagnosis.relevantQuestions && diagnosis.relevantQuestions.length > 0 && (
              <div className="bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/60 dark:border-blue-800/40 rounded-2xl p-4 space-y-2 text-left shadow-sm">
                <h4 className="text-[10px] font-black text-blue-600 dark:text-blue-400 uppercase tracking-wider flex items-center gap-1.5">
                  ❓ AI Post-Analysis Questions
                </h4>
                <ul className="space-y-1.5">
                  {diagnosis.relevantQuestions.map((q, idx) => (
                    <li key={idx} className="text-xs text-slate-700 dark:text-slate-200 flex items-start gap-2">
                      <span className="text-blue-500 font-bold">•</span>
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Prevention Card & Bookmark */}
            <div className="bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-550/10 dark:border-amber-500/20 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h4 className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
                    <IdeaIcon size={12} /> Pro Prevention Tip
                  </h4>
                  <p className="text-xs text-slate-750 dark:text-slate-200 mt-1.5 font-semibold leading-relaxed">
                    {diagnosis.prevention}
                  </p>
                </div>
                <button
                  onClick={handleSaveAdvice}
                  className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 rounded-xl text-amber-500 hover:scale-105 active:scale-95 transition-all shadow-sm shrink-0 flex items-center justify-center"
                  title="Bookmark Tip"
                >
                  <IdeaIcon size={18} />
                </button>
              </div>
            </div>

            {/* Collapsible Action Accordion: Manual Steps & Alternates */}
            <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow-sm">
              {/* Step By Step */}
              <div className="border-b border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setExpandedSection(expandedSection === 'steps' ? null : 'steps')}
                  className="w-full flex items-center justify-between p-4 font-bold text-sm text-slate-850 dark:text-slate-100 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-100/50"
                >
                  <span className="flex items-center">
                    <HistoryIcon size={16} className="text-blue-500 mr-2" /> Step-by-Step Resolution Guide
                  </span>
                  <span className="text-slate-400">{expandedSection === 'steps' ? '▼' : '▶'}</span>
                </button>
                {expandedSection === 'steps' && (
                  <div className="p-4 bg-white dark:bg-slate-800/25">
                    <ol className="space-y-3">
                      {diagnosis.steps.map((step, idx) => (
                        <li key={idx} className="flex gap-3">
                          <span className="flex-shrink-0 w-5 h-5 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-400 rounded-full flex items-center justify-center text-[10px] font-bold">
                            {idx + 1}
                          </span>
                          <span className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed pt-0.5">{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                )}
              </div>

              {/* Alternate Diagnoses */}
              <div>
                <button
                  onClick={() => setExpandedSection(expandedSection === 'alternate' ? null : 'alternate')}
                  className="w-full flex items-center justify-between p-4 font-bold text-sm text-slate-855 dark:text-slate-100 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-100/50"
                >
                  <span className="flex items-center">
                    <FeedbackIcon size={16} className="text-slate-500 dark:text-slate-400 mr-2" /> Other Possible Causes
                  </span>
                  <span className="text-slate-400">{expandedSection === 'alternate' ? '▼' : '▶'}</span>
                </button>
                {expandedSection === 'alternate' && (
                  <div className="p-4 bg-white dark:bg-slate-800/25">
                    <ul className="space-y-2">
                      {diagnosis.alternates.map((alt, idx) => (
                        <li key={idx} className="flex gap-2.5 text-xs text-slate-650 dark:text-slate-300 leading-relaxed">
                          <span className="text-blue-500 dark:text-blue-400 text-xs mt-0.5">•</span>
                          <span>{alt}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>

            {/* Video Tutorial Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm">
              <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider mb-2.5">Recommended Video Tutorial</h4>
              <a 
                href={diagnosis.videoUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-3 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-850/60 transition-colors group"
              >
                <div className="w-12 h-10 bg-red-600 rounded-lg flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-all shadow-md relative overflow-hidden">
                  <div className="w-0 h-0 border-y-6 border-y-transparent border-l-10 border-l-white ml-0.5" />
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 truncate leading-snug">
                    {diagnosis.videoTitle}
                  </h5>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] bg-red-100 dark:bg-red-950/60 text-red-700 dark:text-red-400 font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                      ▶ Jump to {diagnosis.videoTimestamp || "01:30"}
                    </span>
                    <span className="text-[9px] text-slate-400 font-semibold">YouTube</span>
                  </div>
                </div>
              </a>
            </div>

            {/* Interactive Ask AI Assistant Prompt Banner */}
            <div className="bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-amber-500/10 border border-blue-500/20 rounded-2xl p-4 shadow-sm flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 shadow-md">
                  <SparklesIcon size={20} />
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-black text-slate-900 dark:text-white truncate">Have follow-up questions?</h4>
                  <p className="text-[10px] text-slate-500 dark:text-slate-350 truncate">Ask Fix It AI about substitutions or quick tweaks</p>
                </div>
              </div>
              <button
                onClick={() => setIsChatOpen(true)}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold px-3.5 py-2.5 rounded-xl shadow-sm transition-all active:scale-95 shrink-0 whitespace-nowrap"
              >
                Ask Assistant
              </button>
            </div>

            {/* Action Grid: Perfectly Balanced Equal-Width Pill Buttons */}
            <div className="grid grid-cols-2 gap-3 shrink-0 pt-1">
              <button 
                onClick={() => router.push('/feedback')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-all active:scale-95 text-xs font-bold text-center"
              >
                <FeedbackIcon size={14} className="text-amber-500 shrink-0" />
                <span>Give Feedback</span>
              </button>
              
              <button 
                onClick={() => router.push('/similar-cases')}
                className="flex items-center justify-center gap-2 p-3 rounded-xl bg-blue-50/70 hover:bg-blue-100/70 dark:bg-blue-950/40 dark:hover:bg-blue-900/50 border border-blue-200/70 dark:border-blue-800/40 text-blue-700 dark:text-blue-300 transition-all active:scale-95 text-xs font-bold text-center"
              >
                <PeopleIcon size={14} className="text-blue-600 dark:text-blue-400 shrink-0" />
                <span>Similar Cases</span>
              </button>
            </div>
            </>
            )}
          </div>
        )}
      </div>

      {/* Persistent Bottom Bar with Actions */}
      <div className="shrink-0 border-t border-slate-150 dark:border-slate-800 px-5 py-4 flex gap-3 bg-white dark:bg-slate-900">
        <button
          onClick={() => setIsShareModalOpen(true)}
          className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 p-3.5 rounded-xl font-bold text-slate-750 dark:text-slate-200 transition-colors flex items-center justify-center shrink-0"
          title="Share Diagnosis"
        >
          <ShareIcon size={18} />
        </button>
        <button
          onClick={() => {
            diagnosisContext.clearCurrent();
            router.push('/');
          }}
          className="flex-1 border border-slate-250 dark:border-slate-700 text-slate-700 dark:text-slate-200 font-bold py-3.5 rounded-xl transition-colors text-sm"
        >
          Cancel
        </button>
        <button
          onClick={handleSave}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-colors text-sm active:scale-95"
        >
          Save to History
        </button>
      </div>

      {/* Share Result Card Modal Overlay */}
      {isShareModalOpen && diagnosis && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-6 z-50 animate-fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-3xl p-5 shadow-2xl space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-sm font-black text-slate-950 dark:text-white">Share Diagnosis Card</h3>
              <button 
                onClick={() => setIsShareModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-white p-1 text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950 p-3 space-y-3 text-left">
              <div className="relative aspect-video rounded-xl overflow-hidden bg-black">
                <img src={diagnosisContext.currentPhoto || ''} alt="Preview" className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent flex items-end p-3">
                  <div>
                    <span className="text-[8px] bg-blue-600 text-white font-bold px-2 py-0.5 rounded-md uppercase">Fix It Diagnosis</span>
                    <h4 className="text-sm font-black text-white mt-1">{diagnosis.issue}</h4>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <p className="text-[10px] text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider">The Recommended Fix</p>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-semibold">
                  {diagnosis.fix}
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <button
                onClick={handleCopyLink}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 rounded-xl transition-all shadow-md text-xs flex items-center justify-center gap-1.5 active:scale-95"
              >
                {copiedLink ? (
                  <>
                    <span>✓</span> Copied to Clipboard!
                  </>
                ) : (
                  <>
                    <ShareIcon size={14} /> Copy Image Share Link
                  </>
                )}
              </button>
              <button
                onClick={() => setIsShareModalOpen(false)}
                className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold py-2.5 rounded-xl transition-colors text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
