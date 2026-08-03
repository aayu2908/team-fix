'use client';

import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { BakingIcon, SewingIcon, GardeningIcon } from '@/components/Icons';

const categories = [
  { 
    id: 'baking', 
    label: 'Baking', 
    icon: <BakingIcon size={32} className="text-amber-600 dark:text-amber-400" />, 
    desc: 'Cakes, bread, cookies, pastries' 
  },
  { 
    id: 'sewing', 
    label: 'Sewing', 
    icon: <SewingIcon size={32} className="text-indigo-600 dark:text-indigo-400" />, 
    desc: 'Garments, seams, bobbins, fabrics' 
  },
  { 
    id: 'gardening', 
    label: 'Gardening', 
    icon: <GardeningIcon size={32} className="text-emerald-600 dark:text-emerald-400" />, 
    desc: 'Seedlings, soil, watering, drainage' 
  },
];

export default function CategoryPage() {
  const router = useRouter();
  const diagnosis = useDiagnosis();

  const handleSelect = (categoryId: string) => {
    diagnosis.setCurrentCategory(categoryId);
    router.push('/details');
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <div className="text-center">
          <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Project Type</h1>
          <p className="text-[10px] text-slate-450 dark:text-slate-350 font-semibold uppercase tracking-wider">Step 2 of 3</p>
        </div>
        <div className="w-6" />
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 shrink-0">
        <div className="w-2/3 h-full bg-blue-600 rounded-r-full" />
      </div>

      <div className="flex-1 px-6 py-8 flex flex-col justify-center overflow-y-auto">
        <div className="text-center mb-6">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">What are you fixing?</h2>
          <p className="text-xs text-slate-455 dark:text-slate-300 mt-1.5">Select a category to load custom diagnosis questions.</p>
        </div>

        <div className="space-y-4">
          {categories.map((cat) => {
            const isSelected = diagnosis.currentCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleSelect(cat.id)}
                className={`w-full p-5 rounded-2xl transition-all text-left flex items-center gap-5 active:scale-98 group shadow-sm border ${
                  isSelected
                    ? 'border-[#8C4F2B] bg-[#FAF2EB] dark:bg-[#2B1F1A] shadow-md ring-1 ring-[#8C4F2B]'
                    : 'bg-white dark:bg-slate-800 border-slate-200/80 dark:border-slate-700/80 hover:border-blue-600 dark:hover:border-blue-500 hover:bg-blue-50/20 dark:hover:bg-blue-950/10'
                }`}
              >
                <span className={`p-3.5 rounded-xl group-hover:scale-110 transition-all shadow-inner shrink-0 flex items-center justify-center ${
                  isSelected ? 'bg-white dark:bg-slate-900 border border-[#8C4F2B]/20' : 'bg-slate-50 dark:bg-slate-950'
                }`}>
                  {cat.icon}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h3 className={`text-md font-bold transition-colors ${
                      isSelected ? 'text-[#8C4F2B] dark:text-[#E5CBB2]' : 'text-slate-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400'
                    }`}>
                      {cat.label}
                    </h3>
                    {isSelected && (
                      <span className="text-[9px] font-black uppercase tracking-wider bg-[#8C4F2B]/15 text-[#8C4F2B] dark:bg-[#8C4F2B]/30 dark:text-[#E5CBB2] px-2 py-0.5 rounded-full shrink-0">
                        Pre-selected
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-300 truncate mt-0.5">
                    {cat.desc}
                  </p>
                </div>
                <span className={`transition-transform group-hover:translate-x-1 ${
                  isSelected ? 'text-[#8C4F2B] dark:text-[#E5CBB2]' : 'text-slate-300 dark:text-slate-400'
                }`}>
                  {isSelected ? '✓' : '➔'}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
