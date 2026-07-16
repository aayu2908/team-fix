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
  cause: string;
  fix: string;
  prevention: string;
  confidence: number;
  steps: string[];
  alternates: string[];
  videoTitle: string;
  videoUrl: string;
}

const mockDiagnoses: { [key: string]: DiagnosisResult[] } = {
  baking: [
    {
      issue: 'Sunken Cake Center',
      cause: 'Oven door opened too early, releasing heat and collapsing the rising structure.',
      fix: 'Bake for 5 more minutes without opening the door; check with a toothpick.',
      prevention: 'Do not open the oven door during the first 75% of the baking time, and measure baking powder precisely.',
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
      videoTitle: 'Why Cakes Sink in the Middle',
      videoUrl: 'https://www.youtube.com/watch?v=S012tQ9L4-w'
    }
  ],
  sewing: [
    {
      issue: "Bird's Nest (Tangled Thread)",
      cause: 'Upper thread tension is completely loose or machine was threaded with the presser foot down.',
      fix: 'Rethread the machine completely with the presser foot raised, and check bobbin orientation.',
      prevention: 'Always raise the presser foot when threading the upper needle to let thread seat into the tension discs.',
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
      videoTitle: 'How to Fix Sewing Thread Bunching',
      videoUrl: 'https://www.youtube.com/watch?v=R9j0D_g7_g4'
    }
  ],
  gardening: [
    {
      issue: 'Leggy Seedlings',
      cause: 'Insufficient light forcing seedlings to stretch too rapidly toward the light source.',
      fix: 'Move seedlings closer to a window, or place a grow light 2-3 inches directly above them.',
      prevention: 'Provide 14-16 hours of bright light daily from the moment seeds germinate.',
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
      videoTitle: 'How to Fix Leggy Seedlings',
      videoUrl: 'https://www.youtube.com/watch?v=9_iWswvV_Zc'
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

  const loadingTexts = [
    'Scanning photo textures...',
    'Extracting visual anomalies...',
    'Querying expert database...',
    'Cross-referencing context questions...',
    'Generating ranked diagnoses...'
  ];

  // Loading animation simulation
  useEffect(() => {
    if (!diagnosisContext.currentPhoto) {
      router.push('/camera');
      return;
    }

    const interval = setInterval(() => {
      setLoadingStep((prev) => {
        if (prev < loadingTexts.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 300);

    const timer = setTimeout(() => {
      const category = diagnosisContext.currentCategory || 'baking';
      const options = mockDiagnoses[category] || mockDiagnoses['baking'];
      if (options.length > 0) {
        setDiagnosis(options[0]);
      }
      setLoading(false);
    }, 1500);

    return () => {
      clearInterval(interval);
      clearTimeout(timer);
    };
  }, [diagnosisContext.currentPhoto, diagnosisContext.currentCategory, router]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSave = () => {
    if (diagnosis) {
      diagnosisContext.setCurrentDiagnosis({
        issue: diagnosis.issue,
        cause: diagnosis.cause,
        fix: diagnosis.fix,
        prevention: diagnosis.prevention,
        confidence: diagnosis.confidence,
        steps: diagnosis.steps
      });
      diagnosisContext.saveDiagnosis();
      showToast('Diagnosis saved to history!');
      router.push('/');
    }
  };

  const handleSaveAdvice = () => {
    if (diagnosis) {
      diagnosisContext.saveAdviceTip(
        diagnosis.issue,
        diagnosis.prevention,
        diagnosisContext.currentCategory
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
    return (
      <div className="h-full flex flex-col items-center justify-center bg-slate-900 text-white p-6">
        <div className="relative flex items-center justify-center mb-6">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <div className="absolute text-blue-400">
            <SparklesIcon size={28} className="animate-pulse" />
          </div>
        </div>
        <p className="text-sm font-bold text-blue-400 animate-pulse tracking-wide uppercase">
          Fix It Analysis Engine
        </p>
        <p className="text-xs text-slate-400 mt-2 text-center h-4 transition-all">
          {loadingTexts[loadingStep]}
        </p>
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
            {/* The Main Diagnosis Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4 relative overflow-hidden">
              {getCategoryImage(diagnosisContext.currentCategory)}
              <div className="relative z-10 space-y-4">
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-red-50 text-red-800 dark:bg-red-950/30 dark:text-red-400 rounded-full uppercase tracking-wider">
                      Failure detected
                    </span>
                    <span className="text-xs font-black text-slate-400">
                      ID: #{Math.floor(Math.random() * 8999) + 1000}
                    </span>
                  </div>
                  <h2 className="text-xl font-black text-slate-950 dark:text-white mt-1">
                    {diagnosis.issue}
                  </h2>
                </div>

                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Why it happened</h4>
                  <p className="text-xs text-slate-655 dark:text-slate-350 mt-1 leading-relaxed">
                    {diagnosis.cause}
                  </p>
                </div>

                <div className="bg-blue-600 text-white rounded-xl p-4 shadow-inner">
                  <h4 className="text-[10px] font-bold text-blue-100 uppercase tracking-wider">The Primary Fix</h4>
                  <p className="text-sm font-bold mt-1 leading-relaxed">
                    {diagnosis.fix}
                  </p>
                </div>
              </div>
            </div>

            {/* Prevention Card & Bookmark */}
            <div className="bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-550/10 rounded-2xl p-5 shadow-sm space-y-3">
              <div className="flex justify-between items-start gap-3">
                <div>
                  <h4 className="text-[10px] font-bold text-amber-600 dark:text-amber-500 uppercase tracking-wider flex items-center gap-1">
                    <IdeaIcon size={12} /> Pro Prevention Tip
                  </h4>
                  <p className="text-xs text-slate-750 dark:text-slate-300 mt-1.5 font-semibold leading-relaxed">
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
                          <span className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed pt-0.5">{step}</span>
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
                    <FeedbackIcon size={16} className="text-slate-500 mr-2" /> Other Possible Causes
                  </span>
                  <span className="text-slate-400">{expandedSection === 'alternate' ? '▼' : '▶'}</span>
                </button>
                {expandedSection === 'alternate' && (
                  <div className="p-4 bg-white dark:bg-slate-800/25">
                    <ul className="space-y-2">
                      {diagnosis.alternates.map((alt, idx) => (
                        <li key={idx} className="flex gap-2.5 text-xs text-slate-650 dark:text-slate-400 leading-relaxed">
                          <span className="text-blue-500 text-xs mt-0.5">•</span>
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
              <h4 className="text-[10px] font-bold text-slate-455 dark:text-slate-500 uppercase tracking-wider mb-2.5">Recommended Tutorial</h4>
              <a 
                href={diagnosis.videoUrl} 
                target="_blank" 
                rel="noopener noreferrer" 
                className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-850/60 transition-colors group"
              >
                <div className="w-14 h-10 bg-red-600 rounded-lg flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-all shadow-md relative overflow-hidden">
                  <div className="w-0 h-0 border-y-6 border-y-transparent border-l-10 border-l-white ml-1" />
                </div>
                <div className="flex-1 min-w-0">
                  <h5 className="text-xs font-bold text-slate-850 dark:text-slate-250 truncate leading-snug">
                    {diagnosis.videoTitle}
                  </h5>
                  <p className="text-[10px] text-slate-500 truncate mt-0.5 font-semibold">YouTube • Click to watch tutorial</p>
                </div>
              </a>
            </div>

            {/* Action Links */}
            <div className="flex justify-between items-center px-2 py-1 text-xs shrink-0 font-bold">
              <button 
                onClick={() => router.push('/feedback')}
                className="text-slate-500 dark:text-slate-400 hover:underline flex items-center gap-1"
              >
                <FeedbackIcon size={12} /> Didn&apos;t help? Give Feedback
              </button>
              
              <button 
                onClick={() => router.push('/similar-cases')}
                className="text-blue-600 hover:underline flex items-center gap-1"
              >
                <PeopleIcon size={12} /> View Similar Cases
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Persistent Bottom Bar with Actions */}
      <div className="shrink-0 border-t border-slate-150 dark:border-slate-800 px-5 py-4 flex gap-3 bg-white dark:bg-slate-900">
        <button
          onClick={() => setIsShareModalOpen(true)}
          className="bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 p-3.5 rounded-xl font-bold text-slate-750 dark:text-slate-350 transition-colors flex items-center justify-center shrink-0"
          title="Share Diagnosis"
        >
          <ShareIcon size={18} />
        </button>
        <button
          onClick={() => {
            diagnosisContext.clearCurrent();
            router.push('/');
          }}
          className="flex-1 border border-slate-250 dark:border-slate-700 text-slate-700 dark:text-slate-350 font-bold py-3.5 rounded-xl transition-colors text-sm"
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
                className="text-slate-400 hover:text-slate-600 text-sm font-bold p-1"
              >
                ✕
              </button>
            </div>

            {/* The actual image mock preview */}
            <div className="border border-slate-100 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950 p-3 space-y-3">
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
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">The Recommended Fix</p>
                <p className="text-xs text-slate-700 dark:text-slate-350 leading-relaxed font-semibold">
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
                className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-850 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-350 font-bold py-2.5 rounded-xl transition-colors text-xs"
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
