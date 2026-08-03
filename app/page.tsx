'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDiagnosis } from '@/context/DiagnosisContext';
import Navbar from '@/components/Navbar';
import { 
  HomeIcon, 
  CameraIcon, 
  HistoryIcon, 
  BakingIcon, 
  SewingIcon, 
  GardeningIcon, 
  IdeaIcon, 
  EmptyIcon,
  ChevronRightIcon,
  SparklesIcon,
  CheckIcon,
  GlobeIcon,
  PeopleIcon
} from '@/components/Icons';

const ONBOARDING_SLIDES = [
  {
    title: 'Snap the Flop',
    desc: 'Take a quick photo of your cake, seam, or seedling failure. Our analysis engine is ready to scan it.',
    icon: <CameraIcon size={72} className="text-blue-600 dark:text-blue-400" />,
    color: 'bg-blue-50 dark:bg-blue-950/20 border-blue-100 dark:border-blue-900/40 text-blue-600 dark:text-blue-400'
  },
  {
    title: 'Add Quick Context',
    desc: 'Choose custom chips for your project details—no long forms. Tell us your water levels, oven heat, or fabric type.',
    icon: <HistoryIcon size={72} className="text-amber-500 dark:text-amber-400" />,
    color: 'bg-amber-50 dark:bg-amber-950/20 border-amber-100 dark:border-amber-900/40 text-amber-555 dark:text-amber-400'
  },
  {
    title: 'Get the Fix',
    desc: 'Receive a confidence-rated diagnosis, step-by-step resolution guides, similar community cases, and tutorials.',
    icon: <SparklesIcon size={72} className="text-emerald-500 dark:text-emerald-400" />,
    color: 'bg-emerald-50 dark:bg-emerald-950/20 border-emerald-100 dark:border-emerald-900/40 text-emerald-600 dark:text-emerald-400'
  }
];

export default function Home() {
  const { history, savedAdvice, deleteAdviceTip, language, setLanguage, t } = useDiagnosis();
  
  // Bookmarks Expander State
  const [isBookmarksOpen, setIsBookmarksOpen] = useState(false);

  // Splash Screen State (Only plays once per browser session)
  const [showSplash, setShowSplash] = useState(false);
  const [isSplashFading, setIsSplashFading] = useState(false);

  // Onboarding State
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Language Modal State
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  useEffect(() => {
    // 1. Splash timings - Only show once per session
    const hasSeenSplash = sessionStorage.getItem('fixit_splash_shown');
    if (!hasSeenSplash) {
      setShowSplash(true);
      sessionStorage.setItem('fixit_splash_shown', 'true');

      const fadeTimer = setTimeout(() => {
        setIsSplashFading(true);
      }, 1200);

      const removeTimer = setTimeout(() => {
        setShowSplash(false);
      }, 1600);

      return () => {
        clearTimeout(fadeTimer);
        clearTimeout(removeTimer);
      };
    }

    // 2. Onboarding check
    const onboarded = localStorage.getItem('fixit_onboarded');
    setShowOnboarding(!onboarded);
  }, []);

  const handleNext = () => {
    if (currentSlide < ONBOARDING_SLIDES.length - 1) {
      setCurrentSlide(prev => prev + 1);
    } else {
      handleCompleteOnboarding();
    }
  };

  const handleCompleteOnboarding = () => {
    localStorage.setItem('fixit_onboarded', 'true');
    setShowOnboarding(false);
  };

  const resetOnboarding = () => {
    localStorage.removeItem('fixit_onboarded');
    setCurrentSlide(0);
    setShowOnboarding(true);
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'baking': return <BakingIcon size={14} className="inline mr-1" />;
      case 'sewing': return <SewingIcon size={14} className="inline mr-1" />;
      case 'gardening': return <GardeningIcon size={14} className="inline mr-1" />;
      default: return null;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'baking': return 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300';
      case 'sewing': return 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300';
      case 'gardening': return 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300';
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200';
    }
  };

  const recentHistory = history.slice(0, 3);

  return (
    <div className="h-full w-full relative overflow-hidden flex flex-col">
      {/* 🚀 Splash Screen Overlay */}
      {showSplash && (
        <div 
          className={`absolute inset-0 z-50 flex flex-col items-center justify-between py-20 px-6 bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950 text-white ${
            isSplashFading ? 'splash-exit' : ''
          }`}
        >
          <div /> {/* Spacer */}
          <div className="flex flex-col items-center space-y-5">
            {/* Glowing Wrench & Sparkle Icon Logo */}
            <div className="w-20 h-20 rounded-[28px] bg-gradient-to-tr from-blue-600 to-blue-700 flex items-center justify-center shadow-lg shadow-blue-600/20 animate-pulse-glow border border-blue-500/20">
              <SparklesIcon size={38} className="text-white" />
            </div>
            <div className="text-center opacity-0 animate-slide-up-fade">
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-white via-[#FAF2EB] to-[#E5CBB2] bg-clip-text text-transparent">
                Fix It AI
              </h1>
              <p className="text-[10px] text-blue-100/50 tracking-widest uppercase font-black mt-1.5">
                Intelligent Home Assistant
              </p>
            </div>
          </div>
          <div className="flex flex-col items-center space-y-2 opacity-50">
            <div className="w-8 h-8 border-2 border-blue-200/20 border-t-blue-600 rounded-full animate-spin" />
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider mt-1">v1.1.0</span>
          </div>
        </div>
      )}

      {/* 📱 Onboarding Check & Page Views */}
      {showOnboarding === null ? (
        <div className="h-full flex items-center justify-center bg-slate-50 dark:bg-slate-900">
          <div className="w-10 h-10 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : showOnboarding ? (
        /* Onboarding Screen Slider */
        <div className="h-full flex flex-col bg-white dark:bg-slate-900 justify-between p-6 overflow-y-auto select-none">
          {/* Top Header controls */}
          <div className="flex justify-between items-center shrink-0">
            <div className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 bg-blue-600 rounded-full" />
              <span className="text-sm font-black text-slate-800 dark:text-white">Fix It</span>
            </div>
            <button 
              onClick={handleCompleteOnboarding}
              className="text-xs font-bold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
            >
              Skip
            </button>
          </div>

          {/* Animated illustration and text slide */}
          <div key={currentSlide} className="flex-1 flex flex-col items-center justify-center py-6 text-center space-y-6 animate-slide-in">
            {/* Circular Graphic Card */}
            <div className={`w-36 h-36 rounded-[32px] border flex items-center justify-center shadow-inner relative overflow-hidden animate-float ${ONBOARDING_SLIDES[currentSlide].color}`}>
              {ONBOARDING_SLIDES[currentSlide].icon}
            </div>

            <div className="space-y-2 max-w-[280px]">
              <h2 className="text-xl font-black text-slate-950 dark:text-white">
                {ONBOARDING_SLIDES[currentSlide].title}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-300 leading-relaxed">
                {ONBOARDING_SLIDES[currentSlide].desc}
              </p>
            </div>
          </div>

          {/* Action slide indicators and CTA */}
          <div className="space-y-6 shrink-0 pb-2">
            {/* Slide dots */}
            <div className="flex justify-center gap-2">
              {ONBOARDING_SLIDES.map((_, idx) => (
                <span 
                  key={idx}
                  onClick={() => setCurrentSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    currentSlide === idx 
                      ? 'w-6 bg-blue-600' 
                      : 'w-2 bg-slate-200 dark:bg-slate-700'
                  }`}
                />
              ))}
            </div>

            {/* Action button */}
            <button
              onClick={handleNext}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-2xl shadow-lg transition-all text-sm active:scale-98"
            >
              {currentSlide === ONBOARDING_SLIDES.length - 1 ? 'Get Started' : 'Next'}
            </button>
          </div>
        </div>
      ) : (
        /* Home/Gallery View Dashboard */
        <div className="w-full h-full flex flex-col bg-[#FCF8F3] dark:bg-slate-900 text-slate-900 dark:text-white overflow-hidden">
          
          {/* Single Scrollable Container — Header + Content scroll together */}
          <div className="flex-1 overflow-y-auto">

            {/* Top Dark Espresso Curved Header */}
            <div className="bg-[#2B1B15] dark:bg-[#1A100B] text-[#FAF2EB] px-6 pt-7 pb-16 rounded-b-[40px] relative overflow-hidden shadow-xl">
              {/* Subtle Geometric Ring Accents */}
              <div className="w-44 h-44 border-[10px] border-white/[0.04] rounded-full absolute -right-10 bottom-0 pointer-events-none" />
              <div className="w-28 h-28 border-[6px] border-white/[0.04] rounded-full absolute right-14 -top-6 pointer-events-none" />

              {/* User Profile Bar */}
              <div className="flex items-center justify-between mb-7 relative z-10">
                <div className="flex items-center gap-3">
                  {/* Avatar with Terracotta Outline */}
                  <div className="w-10 h-10 rounded-full bg-[#FAF2EB] p-0.5 shadow-md flex items-center justify-center border-2 border-[#C26D46] shrink-0">
                    <img 
                      src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'%3E%3Ccircle cx='50' cy='50' r='50' fill='%23FAF2EB'/%3E%3Ccircle cx='50' cy='38' r='16' fill='%232B1B15'/%3E%3Cpath d='M20 78c0-14 12-23 30-23s30 9 30 23' fill='%232B1B15'/%3E%3C/svg%3E" 
                      alt="Profile Avatar" 
                      className="w-full h-full object-cover rounded-full" 
                    />
                  </div>
                  <div>
                    <p className="text-[9px] text-[#C26D46] font-extrabold uppercase tracking-widest">WELCOME BACK</p>
                    <h3 className="text-sm font-bold text-[#FAF2EB] leading-snug">Aayush Sharma</h3>
                  </div>
                </div>
                
                {/* 🌐 Language Selector Pill */}
                <button
                  onClick={() => setIsLanguageModalOpen(true)}
                  className="language-switcher-btn bg-white/10 hover:bg-white/20 text-[#FAF2EB] px-3.5 py-1.5 rounded-full border border-white/20 transition-all flex items-center gap-1.5 shrink-0 shadow-sm text-xs font-semibold"
                  title={t('selectLanguage')}
                >
                  <GlobeIcon size={13} />
                  <span className="font-bold uppercase tracking-wide">{language} ▾</span>
                </button>
              </div>

              {/* Fix It Title + magic fixes script + Subtitle */}
              <div className="relative z-10 space-y-1.5">
                <h1 className="text-4xl tracking-tight leading-none flex items-baseline flex-wrap gap-x-3">
                  <span className="font-serif-heading font-normal text-[#FAF2EB]">Fix It</span>
                  <span className="font-script text-3xl text-[#C26D46] italic font-normal">magic fixes</span>
                </h1>
                <p className="text-[#FAF2EB]/65 text-xs leading-relaxed max-w-[85%] pt-1">
                  Turn your project flops into clean, master-level fixes instantly.
                </p>
              </div>
            </div>

            {/* Cards — start with -mt-10 overlap over the curved header */}
            <div className="px-5 pb-6 space-y-5 -mt-10">

              {/* Overlapping CTA Card */}
              <div className="relative z-20 bg-[#FAF3EC] dark:bg-slate-800 rounded-[28px] p-6 shadow-xl border border-[#E8D7C8] dark:border-slate-700 text-center space-y-3">
                <span className="inline-block px-4 py-1 bg-[#EADBCF] dark:bg-slate-700 text-[#8C4F2B] dark:text-[#E5CBB2] font-black text-[10px] uppercase tracking-widest rounded-full">
                  AI FAIL DIAGNOSIS
                </span>
                <h2 className="font-serif-heading text-xl font-bold text-[#341F16] dark:text-white whitespace-nowrap">
                  Did something go wrong?
                </h2>
                <p className="text-xs text-[#7A6250] dark:text-slate-300 leading-relaxed max-w-[88%] mx-auto font-medium">
                  Take a photo of your baking, sewing, or gardening fail to diagnose the issue instantly.
                </p>
                <Link href="/camera" className="block pt-1">
                  <button className="w-full bg-[#C26D46] hover:bg-[#A85834] active:scale-95 text-white font-bold py-4 px-6 rounded-full flex items-center justify-center gap-3 shadow-lg transition-all text-sm">
                    <div className="w-7 h-7 rounded-full bg-white/25 flex items-center justify-center shrink-0">
                      <CameraIcon size={16} />
                    </div>
                    <span>Start New Diagnosis</span>
                  </button>
                </Link>
              </div>

            {/* Dashboard Widgets: Saved Advice & Bookmarked Tips */}
            {savedAdvice.length > 0 && (
              <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 dark:border-amber-500/20 rounded-2xl p-4 space-y-3">
                <button
                  type="button"
                  onClick={() => setIsBookmarksOpen(!isBookmarksOpen)}
                  className="w-full flex items-center justify-between text-left"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-amber-600 dark:text-amber-400">
                      <IdeaIcon size={28} />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{t('bookmarkWidget')}</h3>
                      <p className="text-slate-500 dark:text-slate-300 text-xs">{t('bookmarkSub')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="bg-amber-500 text-white font-black text-xs px-2.5 py-0.5 rounded-full shadow-sm">
                      {savedAdvice.length}
                    </span>
                    <span className="text-slate-400 text-xs">{isBookmarksOpen ? '▲' : '▼'}</span>
                  </div>
                </button>

                {isBookmarksOpen && (
                  <div className="pt-2 border-t border-amber-500/10 space-y-2">
                    {savedAdvice.map((item) => (
                      <div key={item.id} className="bg-white dark:bg-slate-800/80 rounded-xl border border-amber-500/20 p-3 flex justify-between items-start gap-2 shadow-sm">
                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${getCategoryColor(item.category)}`}>
                              {getCategoryIcon(item.category)} {item.category}
                            </span>
                            <h4 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">{item.title}</h4>
                          </div>
                          <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed font-medium">
                            {item.tip}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            deleteAdviceTip(item.id);
                          }}
                          className="text-slate-400 hover:text-red-500 text-xs font-bold p-1 shrink-0"
                          title="Remove bookmark"
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Community Showcase Banner */}
            <div className="bg-gradient-to-r from-[#8C4F2B]/10 via-[#B45309]/10 to-amber-500/10 border border-[#8C4F2B]/20 rounded-2xl p-4 shadow-sm space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-[#8C4F2B] text-white flex items-center justify-center shrink-0 shadow-md">
                    <PeopleIcon size={20} />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">Fix It Community</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-350">Explore community fixes, Before & Afters, and tips</p>
                  </div>
                </div>
              </div>
              <Link href="/community" className="block">
                <button className="w-full bg-[#8C4F2B] hover:bg-[#733F20] active:scale-95 text-white font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-all text-xs">
                  <PeopleIcon size={16} /> Explore Community Fixes →
                </button>
              </Link>
            </div>

            {/* Recent History Section */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-sm font-bold tracking-wider text-slate-400 dark:text-slate-350 uppercase">{t('recentTitle')}</h2>
                {history.length > 0 && (
                  <Link href="/history" className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-0.5">
                    {t('viewAll')} ({history.length}) <ChevronRightIcon size={12} />
                  </Link>
                )}
              </div>

              {history.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-12 px-4 text-center">
                  <div className="text-slate-300 dark:text-slate-500 flex justify-center mb-3">
                    <EmptyIcon size={48} />
                  </div>
                  <p className="text-slate-650 dark:text-slate-200 font-semibold text-sm mb-1">{t('noFailures')}</p>
                  <p className="text-slate-400 dark:text-slate-350 text-xs max-w-[200px] mx-auto mb-4">
                    {t('noFailuresSub')}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentHistory.map((entry) => (
                    <Link key={entry.id} href={`/detail/${entry.id}`} className="block">
                      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-3 flex gap-3 items-center hover:bg-slate-50 dark:hover:bg-slate-750 transition-colors shadow-sm animate-fade-in">
                        <img
                          src={entry.photo}
                          alt={entry.diagnosis.issue}
                          className="w-14 h-14 object-cover rounded-lg flex-shrink-0 bg-slate-100 dark:bg-slate-900"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center ${getCategoryColor(entry.category)}`}>
                              {getCategoryIcon(entry.category)} {entry.category.toUpperCase()}
                            </span>
                            <span className="text-[10px] text-slate-400 dark:text-slate-350">
                              {new Date(entry.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {entry.diagnosis.issue}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-350 truncate">
                            {entry.diagnosis.fix}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-md border dark:border-emerald-800/40">
                            {entry.diagnosis.confidence}%
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
            </div>{/* end px-5 pb-6 cards wrapper */}
          </div>{/* end single scrollable container */}

          {/* Persistent Floating Glass Dock Navigation */}
          <Navbar currentPath="/" />
        </div>
      )}

      {/* 🌐 Language Selection Bottom Sheet Drawer */}
      {isLanguageModalOpen && (
        <div className="fixed inset-0 bg-slate-950/80 flex items-end justify-center z-50 animate-fade-in backdrop-blur-sm">
          {/* Backdrop close area */}
          <div className="absolute inset-0 -z-10" onClick={() => setIsLanguageModalOpen(false)} />
          
          <div className="bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 w-full max-w-sm rounded-t-3xl p-5 shadow-2xl space-y-4 animate-slide-in">
            <div className="flex justify-between items-center pb-2 border-b border-slate-100 dark:border-slate-800">
              <h3 className="text-sm font-black text-slate-950 dark:text-white flex items-center gap-1.5">
                <GlobeIcon size={16} className="text-blue-600 dark:text-blue-400" /> {t('selectLanguage')}
              </h3>
              <button 
                onClick={() => setIsLanguageModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 text-xs font-bold p-1"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2 max-h-[220px] overflow-y-auto pr-1">
              {[
                { code: 'en', name: 'English', desc: 'English UI' },
                { code: 'hi', name: 'हिन्दी (Hindi)', desc: 'हिंदी अनुवाद' },
                { code: 'ta', name: 'தமிழ் (Tamil)', desc: 'தமிழ் மொழிபெயர்ப்பு' },
                { code: 'te', name: 'తెలుగు (Telugu)', desc: 'తెలుగు అనువాదం' },
                { code: 'es', name: 'Español', desc: 'Traducción en Español' },
                { code: 'fr', name: 'Français', desc: 'Traduction en Français' }
              ].map((lang) => {
                const isSelected = language === lang.code;
                return (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang.code);
                      setIsLanguageModalOpen(false);
                    }}
                    className={`w-full p-3.5 rounded-xl text-xs font-bold transition-all text-left border flex items-center justify-between active:scale-98 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-md'
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    <div>
                      <span className="block font-bold">{lang.name}</span>
                      <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-450 dark:text-slate-350'}`}>
                        {lang.desc}
                      </span>
                    </div>
                    {isSelected && <CheckIcon size={16} className="shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
