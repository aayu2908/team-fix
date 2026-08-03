'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { CheckIcon, ErrorIcon, FeedbackIcon, IdeaIcon } from '@/components/Icons';

const FEEDBACK_REASONS = [
  { id: 'no-work', label: 'The recommended fix did not work', icon: <ErrorIcon size={16} className="text-red-500" /> },
  { id: 'wrong-diag', label: 'The diagnosed problem is incorrect', icon: <FeedbackIcon size={16} className="text-amber-500" /> },
  { id: 'unclear', label: 'The manual instructions are confusing', icon: <IdeaIcon size={16} className="text-blue-500" /> },
  { id: 'other', label: 'Something else', icon: <FeedbackIcon size={16} className="text-slate-500" /> }
];

export default function FeedbackPage() {
  const router = useRouter();
  const { addFeedback, currentDiagnosis } = useDiagnosis();
  const [selectedReason, setSelectedReason] = useState('');
  const [details, setDetails] = useState('');
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReason) return;

    // Save to context
    addFeedback(selectedReason, details);
    setIsSubmitted(true);
  };

  const handleFinish = () => {
    router.push('/');
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Feedback Form</h1>
        <div className="w-6" />
      </div>

      <div className="flex-1 px-5 py-6 overflow-y-auto">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Header Summary */}
          <div>
            <h2 className="text-lg font-black text-slate-900 dark:text-white">What didn&apos;t work?</h2>
            <p className="text-xs text-slate-450 dark:text-slate-300 mt-1.5 leading-relaxed">
              Help us improve! Tell us what went wrong with your diagnosis report for{' '}
              <strong className="text-blue-600 dark:text-blue-400">
                {currentDiagnosis?.issue || 'your failure scan'}
              </strong>
              .
            </p>
          </div>

          {/* Reason Selection */}
          <div className="space-y-3">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider">
              Select the primary reason
            </label>
            
            <div className="space-y-2.5">
              {FEEDBACK_REASONS.map((r) => {
                const isSelected = selectedReason === r.id;
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setSelectedReason(r.id)}
                    className={`w-full p-4 rounded-xl text-xs font-bold transition-all text-left border flex items-center gap-3 active:scale-98 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
                    }`}
                  >
                    <span className={`p-1.5 rounded-lg flex items-center justify-center shrink-0 ${isSelected ? 'bg-white/10' : 'bg-slate-50 dark:bg-slate-950'}`}>
                      {r.icon}
                    </span>
                    <span className="flex-1 min-w-0 truncate">{r.label}</span>
                    {isSelected && <CheckIcon size={16} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Textarea details */}
          <div className="space-y-3">
            <label className="block text-[10px] font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider">
              What happened instead? (Optional)
            </label>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="e.g., The edges burnt even faster at the lower temperature..."
              className="w-full px-4 py-3 border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs rounded-xl focus:outline-none focus:border-blue-600 dark:focus:border-blue-500 text-slate-800 dark:text-white leading-relaxed min-h-[100px] resize-none"
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            disabled={!selectedReason}
            className={`w-full font-bold py-3.5 rounded-xl transition-all shadow-md text-sm ${
              selectedReason
                ? 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed shadow-none'
            }`}
          >
            Submit Feedback
          </button>
        </form>
      </div>

      {/* Success Modal Overlay */}
      {isSubmitted && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-center justify-center p-6 z-50 animate-fade-in backdrop-blur-sm">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-3xl p-6 text-center space-y-4">
            <div className="w-12 h-12 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border border-emerald-100 dark:border-emerald-900/50 rounded-full flex items-center justify-center mx-auto shadow-sm">
              <CheckIcon size={24} />
            </div>
            
            <div className="space-y-1.5">
              <h3 className="text-md font-black text-slate-950 dark:text-white">Feedback Submitted</h3>
              <p className="text-xs text-slate-500 dark:text-slate-350 leading-relaxed max-w-[240px] mx-auto">
                Thank you! Your feedback helps us retrain and improve our diagnosis algorithms.
              </p>
            </div>

            <button
              onClick={handleFinish}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl transition-all shadow-md text-xs active:scale-95"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
