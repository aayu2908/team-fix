'use client';

import { useState, use } from 'react';
import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { 
  BakingIcon, 
  SewingIcon, 
  GardeningIcon, 
  IdeaIcon, 
  HistoryIcon, 
  FeedbackIcon 
} from '@/components/Icons';

export default function DetailPage({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = use(params);
  const router = useRouter();
  const { history, deleteDiagnosis } = useDiagnosis();
  const entry = history.find((e) => e.id === unwrappedParams.id);
  
  // Accordion expanded sections
  const [expandedSection, setExpandedSection] = useState<'alternate' | 'steps' | null>('steps');

  if (!entry) {
    return (
      <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-900 p-6 text-center">
        <div className="space-y-4">
          <div className="text-slate-350 dark:text-slate-650 flex justify-center">
            <FeedbackIcon size={48} />
          </div>
          <p className="text-slate-650 dark:text-slate-350 text-sm font-semibold">Diagnosis not found</p>
          <button
            onClick={() => router.push('/')}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md text-xs"
          >
            Back to Home
          </button>
        </div>
      </div>
    );
  }

  const handleDelete = () => {
    if (confirm('Are you sure you want to delete this diagnosis from history?')) {
      deleteDiagnosis(entry.id);
      router.push('/history');
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'baking': return <BakingIcon size={12} className="inline mr-1" />;
      case 'sewing': return <SewingIcon size={12} className="inline mr-1" />;
      case 'gardening': return <GardeningIcon size={12} className="inline mr-1" />;
      default: return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'baking': return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      case 'sewing': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300';
      case 'gardening': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-850 dark:text-slate-350';
    }
  };

  // Build simulated alternate causes and video titles if they were missing on the seed
  const mockAlternates = entry.category === 'gardening' 
    ? ['Ambient temperature too high, triggering rapid vertical cell elongation.', 'Crowded seedlings competing for light resources.']
    : entry.category === 'baking'
      ? ['Too much leavening agent (carbon dioxide collapsed under its own weight).', 'Too much liquid or sugar (weakened gluten structure).']
      : ['Bobbin not loaded correctly in bobbin case.', 'Thread tension Dial set too low.'];

  const videoUrl = entry.diagnosis.videoUrl || (
    entry.category === 'gardening' ? 'https://www.youtube.com/watch?v=9_iWswvV_Zc' :
    entry.category === 'baking' ? 'https://www.youtube.com/watch?v=S012tQ9L4-w' :
    'https://www.youtube.com/watch?v=R9j0D_g7_g4'
  );

  const videoTitle = entry.diagnosis.videoTitle || (
    entry.category === 'gardening' ? 'How to Fix Leggy Seedlings' :
    entry.category === 'baking' ? 'Why Cakes Sink in the Middle' :
    'How to Fix Sewing Thread Bunching'
  );

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Past Diagnosis</h1>
        <button 
          onClick={handleDelete}
          className="text-xs bg-red-50 hover:bg-red-100 dark:bg-red-950/20 px-3 py-1.5 rounded-lg font-bold text-red-655 transition-colors"
        >
          Delete
        </button>
      </div>

      <div className="flex-1 space-y-5 pb-6 overflow-y-auto">
        {/* Photo view */}
        {entry.photo && (
          <div className="relative bg-slate-950 aspect-video overflow-hidden shrink-0">
            <img
              src={entry.photo}
              alt="Analyzed fail"
              className="w-full h-full object-cover"
            />
            <div className="absolute bottom-3 right-3 bg-black/60 px-3 py-1 rounded-full text-[10px] text-white font-bold backdrop-blur-md">
              Confidence: {entry.diagnosis.confidence}%
            </div>
          </div>
        )}

        <div className="px-5 space-y-5">
          {/* Metadata info */}
          <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider shrink-0 px-1">
            <span>Date: {new Date(entry.timestamp).toLocaleDateString()}</span>
            <span className={`px-2 py-0.5 rounded-full flex items-center ${getCategoryColor(entry.category)}`}>
              {getCategoryIcon(entry.category)} {entry.category}
            </span>
          </div>

          {/* Context Answers they provided */}
          {entry.contextAnswers && Object.keys(entry.contextAnswers).length > 0 && (
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4 shadow-sm space-y-2.5 animate-fade-in">
              <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider">Context details</h4>
              <div className="grid grid-cols-2 gap-3">
                {Object.entries(entry.contextAnswers)
                  .filter(([q]) => q !== 'observations')
                  .map(([q, a]) => (
                    <div key={q} className="bg-slate-50 dark:bg-slate-900 p-2.5 rounded-xl border border-slate-100 dark:border-slate-800/80 truncate">
                      <p className="text-[9px] text-slate-400 dark:text-slate-350 font-semibold truncate uppercase" title={q}>
                        {q.split('?')[0]}
                      </p>
                      <p className="text-xs text-slate-800 dark:text-slate-200 font-black truncate mt-0.5" title={a}>
                        {a}
                      </p>
                    </div>
                  ))
                }
              </div>
              {entry.contextAnswers['observations'] && (
                <div className="bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-100 dark:border-slate-800/80 mt-2">
                  <p className="text-[9px] text-slate-400 dark:text-slate-350 font-semibold uppercase tracking-wider">User Observations</p>
                  <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 leading-relaxed whitespace-pre-wrap font-semibold">
                    {entry.contextAnswers['observations']}
                  </p>
                </div>
              )}
            </div>
          )}

          {/* The Main Diagnosis Card */}
          <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-5 shadow-sm space-y-4">
            <div>
              <h2 className="text-xl font-black text-slate-950 dark:text-white">
                {entry.diagnosis.issue}
              </h2>
              <p className="text-xs text-slate-655 dark:text-slate-200 mt-1.5 leading-relaxed">
                {entry.diagnosis.cause}
              </p>
            </div>

            <div className="bg-blue-600 text-white rounded-xl p-4 shadow-inner">
              <h4 className="text-[10px] font-bold text-blue-100 uppercase tracking-wider">The Primary Fix</h4>
              <p className="text-sm font-bold mt-1 leading-relaxed">
                {entry.diagnosis.fix}
              </p>
            </div>
          </div>

          {/* Prevention Card */}
          {entry.diagnosis.prevention && (
            <div className="bg-gradient-to-r from-amber-500/5 to-orange-500/5 border border-amber-550/10 dark:border-amber-500/20 rounded-2xl p-5 shadow-sm">
              <h4 className="text-[10px] font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider flex items-center gap-1">
                <IdeaIcon size={12} /> Pro Prevention Tip
              </h4>
              <p className="text-xs text-slate-750 dark:text-slate-200 mt-1.5 font-semibold leading-relaxed">
                {entry.diagnosis.prevention}
              </p>
            </div>
          )}

          {/* Steps & Alternates Accordion */}
          <div className="border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-white dark:bg-slate-800 shadow-sm">
            {/* Step By Step */}
            {entry.diagnosis.steps && entry.diagnosis.steps.length > 0 && (
              <div className="border-b border-slate-200 dark:border-slate-800">
                <button
                  onClick={() => setExpandedSection(expandedSection === 'steps' ? null : 'steps')}
                  className="w-full flex items-center justify-between p-4 font-bold text-sm text-slate-855 dark:text-slate-100 bg-slate-50/50 dark:bg-slate-800/50 hover:bg-slate-100/50"
                >
                  <span className="flex items-center">
                    <HistoryIcon size={16} className="text-blue-500 mr-2" /> Step-by-Step Resolution Guide
                  </span>
                  <span className="text-slate-400">{expandedSection === 'steps' ? '▼' : '▶'}</span>
                </button>
                {expandedSection === 'steps' && (
                  <div className="p-4 bg-white dark:bg-slate-800/25">
                    <ol className="space-y-3">
                      {entry.diagnosis.steps.map((step, idx) => (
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
            )}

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
                    {mockAlternates.map((alt, idx) => (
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
            <h4 className="text-[10px] font-bold text-slate-455 dark:text-slate-350 uppercase tracking-wider mb-2.5">Recommended Tutorial</h4>
            <a 
              href={videoUrl} 
              target="_blank" 
              rel="noopener noreferrer" 
              className="flex items-center gap-3 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-850/60 transition-colors group"
            >
              <div className="w-14 h-10 bg-red-650 rounded-lg flex items-center justify-center text-white shrink-0 group-hover:scale-105 transition-all shadow-md relative overflow-hidden">
                <div className="w-0 h-0 border-y-6 border-y-transparent border-l-10 border-l-white ml-1" />
              </div>
              <div className="flex-1 min-w-0">
                <h5 className="text-xs font-bold text-slate-855 dark:text-slate-100 truncate leading-snug">
                  {videoTitle}
                </h5>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate mt-0.5 font-semibold">YouTube • Click to watch tutorial</p>
              </div>
            </a>
          </div>

          {/* Feedback section link */}
          <div className="pt-1">
            <button 
              onClick={() => router.push('/feedback')}
              className="w-full flex items-center justify-center gap-2 p-3 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 transition-all active:scale-95 text-xs font-bold text-center"
            >
              <FeedbackIcon size={14} className="text-amber-500 shrink-0" />
              <span>Didn&apos;t help? Submit feedback for review</span>
            </button>
          </div>
        </div>
      </div>

      {/* Persistent Bottom Bar with Actions */}
      <div className="shrink-0 border-t border-slate-150 dark:border-slate-800 px-5 py-4 bg-white dark:bg-slate-900">
        <button
          onClick={() => router.push('/')}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-colors text-sm"
        >
          Back to Gallery
        </button>
      </div>
    </div>
  );
}
