'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HomeIcon, CameraIcon, HistoryIcon } from '@/components/Icons';

interface NavbarProps {
  currentPath?: string;
}

export default function Navbar({ currentPath }: NavbarProps) {
  const pathname = usePathname();
  const activePath = currentPath || pathname || '/';

  const isHome = activePath === '/';
  const isDiagnose = activePath === '/camera' || activePath === '/category' || activePath === '/details' || activePath === '/diagnosis';
  const isHistory = activePath === '/history';

  return (
    <div className="shrink-0 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 py-3 px-6 flex justify-around items-center z-30">
      <Link 
        href="/" 
        className={`flex flex-col items-center gap-0.5 transition-colors ${
          isHome ? 'text-[#8C4F2B] dark:text-[#E5CBB2]' : 'text-slate-400 dark:text-slate-350 hover:text-[#8C4F2B]'
        }`}
      >
        <HomeIcon size={20} />
        <span className={`text-[10px] ${isHome ? 'font-black' : 'font-bold'}`}>Home</span>
      </Link>

      <Link 
        href="/camera" 
        className={`flex flex-col items-center gap-0.5 transition-colors ${
          isDiagnose ? 'text-[#8C4F2B] dark:text-[#E5CBB2]' : 'text-slate-400 dark:text-slate-350 hover:text-[#8C4F2B]'
        }`}
      >
        <CameraIcon size={20} />
        <span className={`text-[10px] ${isDiagnose ? 'font-black' : 'font-bold'}`}>Diagnose</span>
      </Link>

      <Link 
        href="/history" 
        className={`flex flex-col items-center gap-0.5 transition-colors ${
          isHistory ? 'text-[#8C4F2B] dark:text-[#E5CBB2]' : 'text-slate-400 dark:text-slate-350 hover:text-[#8C4F2B]'
        }`}
      >
        <HistoryIcon size={20} />
        <span className={`text-[10px] ${isHistory ? 'font-black' : 'font-bold'}`}>History</span>
      </Link>
    </div>
  );
}
