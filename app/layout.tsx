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
        <div 
          className="w-full h-full md:h-[92vh] md:max-h-[852px] md:w-auto bg-white dark:bg-slate-900 md:rounded-[44px] md:shadow-2xl md:border-[12px] md:border-slate-800 dark:md:border-slate-805 overflow-hidden relative flex flex-col mx-auto shrink-0"
          style={{ aspectRatio: '393 / 852' }}
        >
          {/* iOS Status Bar simulation with Dynamic Island */}
          <div className="hidden md:flex justify-between items-center px-6 py-3.5 bg-slate-950 text-white/90 text-[11px] font-semibold select-none relative shrink-0">
            <span>9:41</span>
            
            {/* Dynamic Island */}
            <div className="w-[110px] h-[30px] bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2 z-50 border border-slate-800/20" />
            
            <div className="flex gap-1.5 items-center">
              <span>📶</span>
              <span>🔋</span>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col relative overflow-hidden w-full h-full">
            <DiagnosisProvider>
              {children}
            </DiagnosisProvider>
          </div>
          
          {/* iOS Home Indicator simulation */}
          <div className="hidden md:block py-3 bg-white dark:bg-slate-900 text-center shrink-0 border-t border-slate-100 dark:border-slate-850">
            <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
          </div>
        </div>
      </body>
    </html>
  );
}

