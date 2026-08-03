'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { 
  HomeIcon, 
  CameraIcon, 
  HistoryIcon, 
  BakingIcon, 
  SewingIcon, 
  GardeningIcon, 
  SparklesIcon,
  CheckIcon,
  PeopleIcon
} from '@/components/Icons';

interface CommunityPost {
  id: string;
  authorName: string;
  authorInitials: string;
  authorColor: string;
  authorTime: string;
  category: 'baking' | 'sewing' | 'gardening' | 'tech';
  description: string;
  quote: string;
  helpfulCount: number;
  commentsCount: number;
}

const COMMUNITY_POSTS: CommunityPost[] = [
  {
    id: 'c1',
    authorName: 'Ananya Sharma',
    authorInitials: 'AS',
    authorColor: 'bg-amber-600 text-white',
    authorTime: '2 hours ago',
    category: 'baking',
    description: 'My sourdough was consistently gummy and flat. I was about to give up on my starter entirely until I tried the ice cube steam technique...',
    quote: 'The fix was not more flour, it was more steam. Adding three ice cubes to the bottom tray changed everything.',
    helpfulCount: 24,
    commentsCount: 14
  },
  {
    id: 'c2',
    authorName: 'Rohan Verma',
    authorInitials: 'RV',
    authorColor: 'bg-blue-600 text-white',
    authorTime: 'Yesterday',
    category: 'baking',
    description: 'The outside of my banana bread was burning while the center stayed raw. Fix It suggested my oven heat calibration was off by 25 degrees.',
    quote: 'Turns out my preheat alert was lying to me. Waiting an extra 10 minutes saved the bake.',
    helpfulCount: 89,
    commentsCount: 12
  },
  {
    id: 'c3',
    authorName: 'Priya Patel',
    authorInitials: 'PP',
    authorColor: 'bg-emerald-600 text-white',
    authorTime: '3 days ago',
    category: 'gardening',
    description: 'My indoor tomato seedlings were turning super thin and floppy toward the window sill.',
    quote: 'Positioned grow lights 2 inches above seedling tops and brushed them daily. Stems grew 3x thicker in 4 days!',
    helpfulCount: 42,
    commentsCount: 8
  },
  {
    id: 'c4',
    authorName: 'Sneha Iyer',
    authorInitials: 'SI',
    authorColor: 'bg-indigo-600 text-white',
    authorTime: '4 days ago',
    category: 'sewing',
    description: 'Thread kept nesting and bunching underneath the bobbin case on every seam.',
    quote: 'Raising the presser foot completely before upper threading seated thread in the tension discs correctly!',
    helpfulCount: 67,
    commentsCount: 19
  },
  {
    id: 'c5',
    authorName: 'Vikram Mehta',
    authorInitials: 'VM',
    authorColor: 'bg-purple-600 text-white',
    authorTime: '5 days ago',
    category: 'gardening',
    description: 'My chilli plant leaves were curling inward and yellowing along the margins.',
    quote: 'Adjusted watering to once every 3 days and added neem oil spray. New green shoots appeared within a week!',
    helpfulCount: 35,
    commentsCount: 6
  }
];

const CATEGORY_FILTERS = [
  { id: 'all', label: 'All Fixes' },
  { id: 'baking', label: 'Baking' },
  { id: 'gardening', label: 'Gardening' },
  { id: 'sewing', label: 'Sewing' }
];

export default function CommunityPage() {
  const router = useRouter();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [likedPosts, setLikedPosts] = useState<{ [id: string]: boolean }>({});
  const [likeCounts, setLikeCounts] = useState<{ [id: string]: number }>(() => {
    const initial: { [id: string]: number } = {};
    COMMUNITY_POSTS.forEach(p => initial[p.id] = p.helpfulCount);
    return initial;
  });

  const toggleHelpful = (id: string) => {
    setLikedPosts(prev => {
      const isLiked = !!prev[id];
      const nextState = !isLiked;
      
      setLikeCounts(cPrev => ({
        ...cPrev,
        [id]: (cPrev[id] || 0) + (nextState ? 1 : -1)
      }));

      return { ...prev, [id]: nextState };
    });
  };

  const filteredPosts = selectedFilter === 'all'
    ? COMMUNITY_POSTS
    : COMMUNITY_POSTS.filter(p => p.category === selectedFilter);

  return (
    <div className="w-full h-full flex flex-col bg-[#FAF2EB] dark:bg-slate-900 text-slate-900 dark:text-white overflow-hidden">
      {/* Top Header */}
      <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-xl border-b border-slate-100 dark:border-slate-800 px-4 py-3.5 flex items-center justify-between shrink-0 sticky top-0 z-20">
        <button onClick={() => router.push('/')} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <div className="text-center">
          <h1 className="text-base font-black tracking-tight text-[#8C4F2B] dark:text-[#E5CBB2]">Fix It Community</h1>
          <p className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider font-sans">Real Rescues & Solution Tips</p>
        </div>
        <div className="w-6" />
      </div>

      <div className="flex-1 px-4 py-5 space-y-5 overflow-y-auto">
        {/* Category Filter Chips */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {CATEGORY_FILTERS.map(f => {
            const isActive = selectedFilter === f.id;
            return (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id)}
                className={`px-5 py-2 rounded-full text-xs font-bold transition-all shrink-0 active:scale-95 ${
                  isActive
                    ? 'bg-[#8C4F2B] text-white shadow-sm'
                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100'
                }`}
              >
                {f.label}
              </button>
            );
          })}
        </div>

        {/* Intro Spotlight Banner */}
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#542916] via-[#8C4F2B] to-[#B45309] p-5 shadow-md text-white border border-[#8C4F2B]/30">
          <div className="relative z-10 space-y-1.5">
            <div className="flex items-center gap-1.5 text-amber-200 text-[10px] font-black uppercase tracking-wider">
              <SparklesIcon size={14} className="text-amber-300" /> Category Spotlight
            </div>
            <h2 className="text-lg font-black leading-snug">
              Community Rescues & Fixes
            </h2>
            <p className="text-xs text-amber-100/90 leading-relaxed font-medium">
              See how makers across India resolved project flops with simple, actionable tweaks.
            </p>
          </div>
        </div>

        {/* Story Feed */}
        <div className="space-y-4">
          {filteredPosts.map(post => {
            const isHelpful = !!likedPosts[post.id];
            return (
              <div
                key={post.id}
                className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-200 dark:border-slate-700 p-4.5 shadow-sm space-y-3.5"
              >
                {/* Author Info */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-full ${post.authorColor} flex items-center justify-center font-black text-xs shadow-sm shrink-0`}>
                      {post.authorInitials}
                    </div>
                    <div>
                      <h3 className="text-xs font-bold text-slate-900 dark:text-white leading-tight">
                        {post.authorName}
                      </h3>
                      <p className="text-[10px] text-slate-400 font-medium mt-0.5">
                        {post.authorTime} • {post.category.toUpperCase()}
                      </p>
                    </div>
                  </div>
                  <span className="text-[9px] font-black px-2.5 py-1 bg-emerald-100 dark:bg-emerald-950/60 text-emerald-800 dark:text-emerald-300 rounded-full uppercase tracking-wider flex items-center gap-1 shadow-sm">
                    <CheckIcon size={10} /> Resolved
                  </span>
                </div>

                {/* Story Description & Quote Box */}
                <div className="space-y-2.5">
                  <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                    {post.description}
                  </p>
                  <div className="bg-[#FAF2EB] dark:bg-slate-900/60 border-l-4 border-[#8C4F2B] p-3.5 rounded-r-xl">
                    <p className="text-xs italic text-[#8C4F2B] dark:text-[#E5CBB2] font-semibold leading-relaxed">
                      &ldquo;{post.quote}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Action Bar */}
                <div className="flex items-center justify-between pt-1">
                  <button
                    type="button"
                    onClick={() => toggleHelpful(post.id)}
                    className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 ${
                      isHelpful
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100'
                    }`}
                  >
                    <span>👍</span>
                    <span>Helpful</span>
                    <span className={`text-[10px] px-1.5 py-0.5 rounded-md ${isHelpful ? 'bg-blue-700 text-white' : 'bg-slate-100 dark:bg-slate-700'}`}>
                      {likeCounts[post.id] || post.helpfulCount}
                    </span>
                  </button>
                  <span className="text-[10px] text-slate-400 font-semibold">
                    {post.commentsCount} comments
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Persistent Floating Glass Dock Navigation */}
      <Navbar currentPath="/community" />
    </div>
  );
}
