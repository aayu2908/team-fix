import type { Metadata } from "next";
import "./globals.css";
import { DiagnosisProvider } from "@/context/DiagnosisContext";

export const metadata: Metadata = {
  title: "Fix It",
  description: "Diagnose and fix your hobby project failures",
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full">
      <body className="bg-slate-100 dark:bg-slate-950 flex justify-center items-center h-full overflow-hidden text-slate-800 font-sans">
        <div className="w-full max-w-[360px] h-full md:h-[800px] bg-white dark:bg-slate-900 md:rounded-[36px] md:shadow-2xl md:border-[12px] md:border-slate-800 dark:md:border-slate-805 overflow-hidden relative flex flex-col">
          {/* Android Status Bar simulation on desktop */}
          <div className="hidden md:flex justify-between items-center px-4 py-2 bg-slate-950 text-white/90 text-[10px] font-bold select-none relative shrink-0">
            <span>9:41</span>
            
            {/* Centered Punch Hole Camera */}
            <div className="w-3.5 h-3.5 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-1.5" />
            
            <div className="flex gap-1.5 items-center">
              <span>📶</span>
              <span className="w-5 h-2.5 border border-white/50 rounded-sm p-0.5 flex items-center relative">
                <span className="h-full w-3/4 bg-white block rounded-[1px]" />
                <span className="w-0.5 h-1 bg-white/50 absolute -right-1 top-0.5 rounded-r-xs" />
              </span>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col relative overflow-hidden">
            <DiagnosisProvider>
              {children}
            </DiagnosisProvider>
          </div>
          
          {/* Android 3-Button Navigation Bar simulation on desktop */}
          <div className="hidden md:flex justify-around items-center h-11 bg-slate-950 text-white/40 text-xs shrink-0 select-none border-t border-slate-900">
            <button className="w-8 h-8 flex items-center justify-center hover:text-white transition-colors">
              <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="m15 18-6-6 6-6"/>
              </svg>
            </button>
            <button className="w-8 h-8 flex items-center justify-center hover:text-white transition-colors">
              <circle cx="12" cy="12" r="5.5" stroke="currentColor" strokeWidth="2.5" />
            </button>
            <button className="w-8 h-8 flex items-center justify-center hover:text-white transition-colors">
              <rect width="11" height="11" x="6.5" y="6.5" rx="1.5" stroke="currentColor" strokeWidth="2.5" />
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}

