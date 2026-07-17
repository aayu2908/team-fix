'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useDiagnosis } from '@/context/DiagnosisContext';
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
  GlobeIcon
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
  const { history, savedAdvice, language, setLanguage, t } = useDiagnosis();
  
  // Splash Screen State
  const [showSplash, setShowSplash] = useState(true);
  const [isSplashFading, setIsSplashFading] = useState(false);

  // Onboarding State
  const [showOnboarding, setShowOnboarding] = useState<boolean | null>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  // Language Modal State
  const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);

  useEffect(() => {
    // 1. Splash timings
    const fadeTimer = setTimeout(() => {
      setIsSplashFading(true);
    }, 1800);

    const removeTimer = setTimeout(() => {
      setShowSplash(false);
    }, 2400);

    // 2. Onboarding check
    const onboarded = localStorage.getItem('fixit_onboarded');
    setShowOnboarding(!onboarded);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(removeTimer);
    };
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
      default: return 'bg-slate-100 text-slate-800 dark:bg-slate-855 dark:text-slate-355';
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
              <h1 className="text-3xl font-extrabold tracking-tight bg-gradient-to-r from-blue-200 via-blue-100 to-emerald-500 bg-clip-text text-transparent">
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
              <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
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
                      : 'w-2 bg-slate-200 dark:bg-slate-800'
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
        <div className="w-full h-full flex flex-col bg-slate-55 dark:bg-slate-900 overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-br from-blue-600 via-blue-700 to-indigo-800 text-white px-6 py-8 relative overflow-hidden shrink-0">
            <div className="absolute right-0 bottom-0 translate-y-6 translate-x-6 w-32 h-32 bg-white/10 rounded-full blur-xl" />
            <div className="absolute left-1/4 top-0 -translate-y-8 w-24 h-24 bg-blue-500/20 rounded-full blur-lg" />
            
            {/* User Profile Bar */}
            <div className="flex items-center justify-between mb-5 relative z-10">
              <div className="flex items-center gap-3">
                {/* Avatar with Aurora Ring */}
                <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-amber-400 via-pink-500 to-purple-600 p-[1.5px] shadow-md transition-transform active:scale-95 cursor-pointer">
                  <img 
                    src="data:image/svg+xml;utf8,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='none'%3E%3Ccircle cx='50' cy='50' r='50' fill='%238C4F2B'/%3E%3Ccircle cx='50' cy='40' r='18' fill='%23FAF2EB'/%3E%3Cpath d='M18 78c0-15 12-25 32-25s32 10 32 25' fill='%23FAF2EB'/%3E%3C/svg%3E" 
                    alt="Profile Avatar" 
                    className="w-full h-full object-cover rounded-full border border-white/10" 
                  />
                </div>
                <div>
                  <p className="text-[9px] text-blue-200/90 font-bold uppercase tracking-wider">Welcome back</p>
                  <h3 className="text-xs font-black text-white/90">Aayush Sharma</h3>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                {/* 🌐 Language Switcher Button */}
                <button
                  onClick={() => setIsLanguageModalOpen(true)}
                  className="language-switcher-btn bg-white/15 hover:bg-white/25 text-white p-2 rounded-xl border border-white/15 transition-all flex items-center justify-center shrink-0 shadow-sm"
                  title={t('selectLanguage')}
                >
                  <GlobeIcon size={13} />
                  <span className="text-[9px] font-black ml-1 uppercase">{language}</span>
                </button>
              </div>
            </div>

            {/* Title & Subtitle */}
            <div className="relative z-10">
              <h1 className="text-2xl font-black tracking-tight">{t('title')}</h1>
              <p className="text-blue-100 text-xs mt-1 leading-relaxed max-w-[85%]">{t('subtitle')}</p>
            </div>
          </div>

          <div className="flex-1 px-5 py-6 space-y-6 overflow-y-auto">
            {/* Interactive Live Diagnostic Scanner Widget */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-700 p-5 relative overflow-hidden transition-all z-0">
              {/* Header inside widget */}
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-[11px] font-extrabold uppercase tracking-widest text-slate-400 dark:text-slate-500">
                  AI Viewfinder
                </h2>
                <div className="flex items-center gap-1.5 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-0.5 rounded-full border border-emerald-200/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                  <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                    Scanner Online
                  </span>
                </div>
              </div>

              {/* Viewfinder Window */}
              <div className="relative w-full h-[120px] rounded-xl bg-slate-950/5 dark:bg-slate-950/40 border border-slate-200/50 dark:border-slate-850/50 overflow-hidden flex flex-col justify-center items-center mb-4">
                {/* Viewfinder brackets */}
                <div className="absolute top-2.5 left-2.5 w-3 h-3 border-t-2 border-l-2 border-slate-400/45 rounded-tl-[2px]" />
                <div className="absolute top-2.5 right-2.5 w-3 h-3 border-t-2 border-r-2 border-slate-400/45 rounded-tr-[2px]" />
                <div className="absolute bottom-2.5 left-2.5 w-3 h-3 border-b-2 border-l-2 border-slate-400/45 rounded-bl-[2px]" />
                <div className="absolute bottom-2.5 right-2.5 w-3 h-3 border-b-2 border-r-2 border-slate-400/45 rounded-br-[2px]" />

                {/* Laser scan line overlay */}
                <div className="absolute left-4 right-4 h-0.5 bg-gradient-to-r from-transparent via-[#8C4F2B] to-transparent animate-scan z-10 shadow-[0_0_8px_#8C4F2B]" />

                {/* Scanner content background */}
                <div className="text-center px-6 pointer-events-none select-none z-0">
                  <p className="text-[10px] text-slate-400 dark:text-slate-500 leading-relaxed max-w-[80%] mx-auto">
                    {t('cameraDesc')}
                  </p>
                </div>
              </div>

              {/* Shutter Scan Trigger Button */}
              <Link href="/camera" className="block">
                <button className="w-full bg-[#8C4F2B] hover:bg-[#733F20] active:scale-[0.98] text-white font-bold py-3 px-6 rounded-xl flex items-center justify-center gap-2 shadow-md shadow-[#8C4F2B]/15 transition-all text-xs tracking-wider uppercase font-black">
                  <CameraIcon size={14} className="text-white" />
                  <span>{t('startBtn')}</span>
                </button>
              </Link>
            </div>

            {/* Dashboard Widgets: Saved Advice Counter */}
            {savedAdvice.length > 0 && (
              <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 border border-amber-500/20 dark:border-amber-500/10 rounded-2xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-amber-600 dark:text-amber-500">
                    <IdeaIcon size={28} />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-880 dark:text-slate-200">{t('bookmarkWidget')}</h3>
                    <p className="text-slate-500 dark:text-slate-400 text-xs">{t('bookmarkSub')}</p>
                  </div>
                </div>
                <span className="bg-amber-500 text-white font-black text-sm px-3 py-1 rounded-full">
                  {savedAdvice.length}
                </span>
              </div>
            )}

            {/* Recent History Section */}
            <div>
              <div className="flex justify-between items-center mb-3">
                <h2 className="text-sm font-bold tracking-wider text-slate-400 dark:text-slate-500 uppercase">{t('recentTitle')}</h2>
                {history.length > 0 && (
                  <Link href="/history" className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-0.5">
                    {t('viewAll')} ({history.length}) <ChevronRightIcon size={12} />
                  </Link>
                )}
              </div>

              {history.length === 0 ? (
                <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl py-12 px-4 text-center">
                  <div className="text-slate-300 dark:text-slate-600 flex justify-center mb-3">
                    <EmptyIcon size={48} />
                  </div>
                  <p className="text-slate-650 dark:text-slate-300 font-semibold text-sm mb-1">{t('noFailures')}</p>
                  <p className="text-slate-400 dark:text-slate-500 text-xs max-w-[200px] mx-auto mb-4">
                    {t('noFailuresSub')}
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {recentHistory.map((entry) => (
                    <Link key={entry.id} href={`/detail/${entry.id}`} className="block">
                      <div className="bg-white dark:bg-slate-800 rounded-xl border border-slate-100 dark:border-slate-700 p-3 flex gap-3 items-center hover:bg-slate-55 dark:hover:bg-slate-755 transition-colors shadow-sm animate-fade-in">
                        <img
                          src={entry.photo}
                          alt={entry.diagnosis.issue}
                          className="w-14 h-14 object-cover rounded-lg flex-shrink-0 bg-slate-100"
                        />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-1.5 mb-0.5">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center ${getCategoryColor(entry.category)}`}>
                              {getCategoryIcon(entry.category)} {entry.category.toUpperCase()}
                            </span>
                            <span className="text-[10px] text-slate-400">
                              {new Date(entry.timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                            </span>
                          </div>
                          <h3 className="font-bold text-sm text-slate-900 dark:text-white truncate">
                            {entry.diagnosis.issue}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {entry.diagnosis.fix}
                          </p>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/30 px-2 py-1 rounded-md">
                            {entry.diagnosis.confidence}%
                          </span>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Persistent Bottom Bar */}
          <div className="shrink-0 border-t border-slate-100 dark:border-slate-850 bg-white dark:bg-slate-900 py-3 px-6 flex justify-around items-center">
            <Link href="/" className="flex flex-col items-center gap-0.5 text-blue-600">
              <HomeIcon size={20} />
              <span className="text-[9px] font-bold">{t('home')}</span>
            </Link>
            <Link href="/camera" className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-blue-500 transition-colors">
              <CameraIcon size={20} />
              <span className="text-[9px] font-semibold">{t('diagnose')}</span>
            </Link>
            <Link href="/history" className="flex flex-col items-center gap-0.5 text-slate-400 hover:text-blue-500 transition-colors">
              <HistoryIcon size={20} />
              <span className="text-[9px] font-semibold">{t('history')}</span>
            </Link>
          </div>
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
                <GlobeIcon size={16} className="text-blue-600" /> {t('selectLanguage')}
              </h3>
              <button 
                onClick={() => setIsLanguageModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 text-xs font-bold p-1"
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
                        : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    <div>
                      <span className="block font-bold">{lang.name}</span>
                      <span className={`text-[10px] block mt-0.5 ${isSelected ? 'text-blue-100' : 'text-slate-450 dark:text-slate-500'}`}>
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
