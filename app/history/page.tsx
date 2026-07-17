'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { 
  HomeIcon, 
  CameraIcon, 
  HistoryIcon, 
  BakingIcon, 
  SewingIcon, 
  GardeningIcon, 
  TrashIcon, 
  EmptyIcon 
} from '@/components/Icons';

export default function HistoryPage() {
  const router = useRouter();
  const { history, deleteDiagnosis, t } = useDiagnosis();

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

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.push('/')} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">{t('savedHistory')}</h1>
        <div className="w-6" />
      </div>

      <div className="flex-1 px-5 py-5 space-y-4 overflow-y-auto">
        {history.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-center py-20 animate-fade-in">
            <div className="text-slate-350 dark:text-slate-650 flex justify-center mb-3">
              <EmptyIcon size={48} />
            </div>
            <h3 className="text-sm font-black text-slate-800 dark:text-white mb-1">{t('noSavedHist')}</h3>
            <p className="text-slate-400 dark:text-slate-500 text-xs max-w-[200px] mx-auto">
              {t('noSavedSub')}
            </p>
          </div>
        ) : (
          <div className="space-y-3 pb-8">
            {history.map((entry) => (
              <div 
                key={entry.id} 
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-3.5 flex gap-3 items-center hover:bg-slate-50 dark:hover:bg-slate-750/30 transition-colors shadow-sm relative group animate-fade-in"
              >
                {/* Clicking item navigates to detail */}
                <Link href={`/detail/${entry.id}`} className="flex-1 flex gap-3 items-center min-w-0">
                  <img
                    src={entry.photo}
                    alt={entry.diagnosis.issue}
                    className="w-14 h-14 object-cover rounded-xl flex-shrink-0 bg-slate-100"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 mb-1">
                      <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wider flex items-center ${getCategoryColor(entry.category)}`}>
                        {getCategoryIcon(entry.category)} {entry.category}
                      </span>
                      <span className="text-[10px] text-slate-400">
                        {new Date(entry.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                      </span>
                    </div>
                    
                    <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                      {entry.diagnosis.issue}
                    </h3>
                    <p className="text-xs text-slate-555 dark:text-slate-400 truncate mt-0.5">
                      {entry.diagnosis.fix}
                    </p>
                  </div>
                </Link>

                {/* Right actions: Confidence + Delete */}
                <div className="flex flex-col items-end gap-2 flex-shrink-0 ml-1">
                  <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/20 px-2 py-1 rounded-md">
                    {entry.diagnosis.confidence}%
                  </span>
                  
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      e.preventDefault();
                      if (confirm(t('deleteConfirm'))) {
                        deleteDiagnosis(entry.id);
                      }
                    }}
                    className="text-slate-400 hover:text-red-655 hover:bg-red-50 dark:hover:bg-red-950/20 p-1.5 rounded-lg transition-colors flex items-center justify-center"
                    title="Delete Entry"
                  >
                    <TrashIcon size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Persistent Bottom Bar */}
      <div className="shrink-0 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 px-6 flex justify-around items-center">
        <Link href="/" className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-blue-500 transition-colors">
          <HomeIcon size={20} />
          <span className="text-[9px] font-semibold">{t('home')}</span>
        </Link>
        <Link href="/camera" className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-blue-500 transition-colors">
          <CameraIcon size={20} />
          <span className="text-[9px] font-semibold">{t('diagnose')}</span>
        </Link>
        <Link href="/history" className="flex flex-col items-center gap-0.5 text-blue-600">
          <HistoryIcon size={20} />
          <span className="text-[9px] font-bold">{t('history')}</span>
        </Link>
      </div>
    </div>
  );
}
