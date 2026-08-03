'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { PeopleIcon, EmptyIcon } from '@/components/Icons';

interface CaseItem {
  id: string;
  category: string;
  name: string;
  date: string;
  problem: string;
  experience: string;
  solution: string;
  helpfulCount: number;
}

const mockCases: CaseItem[] = [
  {
    id: 'c1',
    category: 'gardening',
    name: 'Ananya Sharma',
    date: '2 weeks ago',
    problem: 'Leggy tomato starts',
    experience: 'My tomato seedlings were about 4 inches tall but extremely thin and falling over. They were sitting on my kitchen windowsill.',
    solution: 'I bought a cheap T5 grow light, lowered it to exactly 2 inches above the leaves, and kept it on for 15 hours a day. Within a week, the stems doubled in thickness!',
    helpfulCount: 42
  },
  {
    id: 'c2',
    category: 'gardening',
    name: 'Rohan Verma',
    date: '1 month ago',
    problem: 'Weak pepper sprouts',
    experience: 'My pepper seedlings were growing super tall and pale, stretching toward the window.',
    solution: 'I moved them to a cooler room (62°F) and placed a shop light right over them. I also ran a small fan on low to create a light breeze, which makes the stems stronger.',
    helpfulCount: 28
  },
  {
    id: 'c3',
    category: 'baking',
    name: 'Priya Patel',
    date: '3 days ago',
    problem: 'Vanilla cake collapsed',
    experience: 'I was so excited to check my cake that I opened the oven door at 20 minutes. The middle immediately deflated like a balloon.',
    solution: 'Next time I forced myself to keep the oven closed until 30 minutes (about 80% of bake time). It rose perfectly and had a flat, beautiful top.',
    helpfulCount: 56
  },
  {
    id: 'c4',
    category: 'sewing',
    name: 'Sneha Iyer',
    date: '3 weeks ago',
    problem: 'Massive thread nests under fabric',
    experience: 'My machine was sewing fine, then suddenly a giant knot of threads gathered underneath the needle plate, jamming everything.',
    solution: 'I realized I threaded the top needle with the presser foot down, so the thread never entered the tension discs. Rethreaded it with the foot UP, and it works perfectly now!',
    helpfulCount: 89
  },
  {
    id: 'c5',
    category: 'baking',
    name: 'Vikram Mehta',
    date: '1 week ago',
    problem: 'Sunken banana bread',
    experience: 'My loaf looked amazing in the oven, but collapsed in the center as soon as it cooled.',
    solution: 'I checked my baking powder, and it was expired! Replaced it with a fresh tin, reduced the amount by 1/4 tsp, and it turned out great.',
    helpfulCount: 19
  }
];

export default function SimilarCasesPage() {
  const router = useRouter();
  const { currentCategory } = useDiagnosis();
  const [cases, setCases] = useState<CaseItem[]>(mockCases);
  const [clickedHelpful, setClickedHelpful] = useState<{ [key: string]: boolean }>({});

  const filterCategory = currentCategory || 'gardening';
  const filteredCases = cases.filter(c => c.category === filterCategory);

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('');
  };

  const handleHelpful = (id: string) => {
    if (clickedHelpful[id]) return;
    
    setClickedHelpful({ ...clickedHelpful, [id]: true });
    setCases(prev => prev.map(c => {
      if (c.id === id) {
        return { ...c, helpfulCount: c.helpfulCount + 1 };
      }
      return c;
    }));
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-y-auto">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Similar Cases</h1>
        <div className="w-6" />
      </div>

      <div className="flex-1 px-5 py-5 space-y-4">
        <div className="bg-blue-50 dark:bg-blue-950/20 border border-blue-100 dark:border-blue-900/50 p-4 rounded-2xl flex items-start gap-2.5">
          <PeopleIcon size={18} className="text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <p className="text-xs text-blue-800 dark:text-blue-300 leading-relaxed font-semibold">
            Showing community fixes for other <strong>{filterCategory.toUpperCase()}</strong> projects facing similar issues.
          </p>
        </div>

        {filteredCases.length === 0 ? (
          <div className="text-center py-16">
            <div className="text-slate-300 dark:text-slate-500 flex justify-center mb-3">
              <EmptyIcon size={48} />
            </div>
            <p className="text-slate-500 dark:text-slate-350 text-xs font-semibold">No similar cases found for this category yet.</p>
          </div>
        ) : (
          <div className="space-y-4 pb-6">
            {filteredCases.map((c) => (
              <div 
                key={c.id} 
                className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl p-4 space-y-3 shadow-sm animate-fade-in"
              >
                {/* Author Info */}
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-950/50 border border-blue-100/50 dark:border-blue-900/50 text-blue-700 dark:text-blue-400 flex items-center justify-center text-xs font-black shrink-0 select-none">
                      {getInitials(c.name)}
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-slate-900 dark:text-white">{c.name}</h3>
                      <p className="text-[9px] text-slate-450 dark:text-slate-350 font-semibold">{c.date}</p>
                    </div>
                  </div>
                  <span className="text-[9px] font-bold px-2 py-0.5 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-400 rounded-md">
                    RESOLVED
                  </span>
                </div>

                {/* Problem Description */}
                <div>
                  <h4 className="text-[10px] font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider">The Failure</h4>
                  <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mt-0.5">
                    &ldquo;{c.problem}&rdquo;
                  </p>
                  <p className="text-xs text-slate-550 dark:text-slate-300 mt-1 leading-relaxed">
                    {c.experience}
                  </p>
                </div>

                {/* The Resolution */}
                <div className="bg-emerald-50/50 dark:bg-emerald-950/20 border-l-3 border-emerald-500 p-3 rounded-r-xl">
                  <h4 className="text-[10px] font-bold text-emerald-700 dark:text-emerald-400 uppercase tracking-wider">How I fixed it</h4>
                  <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed font-semibold">
                    {c.solution}
                  </p>
                </div>

                {/* Helpful CTA */}
                <div className="flex justify-between items-center pt-1.5 border-t border-slate-100 dark:border-slate-700">
                  <span className="text-[10px] text-slate-455 dark:text-slate-350 font-semibold">
                    👍 {c.helpfulCount} people found this helpful
                  </span>
                  
                  <button
                    onClick={() => handleHelpful(c.id)}
                    disabled={clickedHelpful[c.id]}
                    className={`text-[10px] font-bold px-3 py-1.5 rounded-lg border transition-all ${
                      clickedHelpful[c.id]
                        ? 'bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-800 dark:text-slate-400 dark:border-slate-700'
                        : 'bg-white dark:bg-slate-800 border-slate-250 dark:border-slate-700 text-slate-755 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-750 active:scale-95'
                    }`}
                  >
                    {clickedHelpful[c.id] ? 'Thank You!' : 'Helpful'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
