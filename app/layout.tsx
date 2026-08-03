import type { Metadata } from "next";
import "./globals.css";
import { DiagnosisProvider } from "@/context/DiagnosisContext";

export const metadata: Metadata = {
  title: "Fix It AI - Intelligent Hobby & Craft Failure Assistant",
  description: "Snap a photo of your baking, sewing, or gardening failure. Powered by Gemini 2.5 Flash Multimodal AI to deliver instant, step-by-step diagnostic recovery guides.",
  keywords: ["AI failure diagnosis", "baking fix", "sewing troubleshooting", "gardening recovery", "Gemini AI", "Fix It AI"],
  authors: [{ name: "Fix It AI Team" }],
  openGraph: {
    title: "Fix It AI - Intelligent Hobby Failure Assistant",
    description: "Instant AI visual diagnosis for baking, sewing, and gardening project flops.",
    type: "website",
  },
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
          className="w-full h-full sm:w-[393px] sm:h-[852px] bg-white dark:bg-slate-900 sm:rounded-[44px] sm:shadow-2xl sm:border-[12px] sm:border-slate-800 dark:sm:border-slate-805 overflow-hidden relative flex flex-col mx-auto shrink-0"
        >
          {/* iOS Status Bar simulation with Dynamic Island */}
          <div className="hidden sm:flex justify-between items-center px-6 py-3.5 bg-slate-950 text-white/90 text-[11px] font-semibold select-none relative shrink-0">
            <span>9:41</span>
            
            {/* Dynamic Island */}
            <div className="w-[110px] h-[30px] bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-2 z-50 border border-slate-800/20" />
            
            <div className="flex gap-2 items-center">
              {/* Cellular Signal Icon */}
              <svg width="17" height="11" viewBox="0 0 17 11" className="text-white fill-current shrink-0">
                <rect x="0" y="8.5" width="2.2" height="2.5" rx="0.5" />
                <rect x="3.5" y="6.5" width="2.2" height="4.5" rx="0.5" />
                <rect x="7" y="4.5" width="2.2" height="6.5" rx="0.5" />
                <rect x="10.5" y="2.5" width="2.2" height="8.5" rx="0.5" />
                <rect x="14" y="0.5" width="2.2" height="10.5" rx="0.5" opacity="0.4" />
              </svg>
              
              {/* Wi-Fi Icon */}
              <svg width="15" height="11" viewBox="0 0 15 11" className="text-white fill-current shrink-0">
                <path d="M7.5 11a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm-3-3a4.2 4.2 0 0 1 6 0l-1 1a2.8 2.8 0 0 0-4 0l-1-1zm-2-2a7a7 0 0 1 10 0l-1 1a5.6 5.6 0 0 0-8 0l-1-1zm-1.8-1.8a9.6 9.6 0 0 1 13.6 0l-1 1a8.2 8.2 0 0 0-11.6 0l-1-1z" />
              </svg>

              {/* Battery Icon */}
              <div className="flex items-center gap-0.5 shrink-0">
                <div className="w-5.5 h-3 border border-white/80 rounded-[4px] p-0.5 flex items-center relative">
                  <div className="h-full w-[80%] bg-white rounded-[2px]" />
                  <div className="w-0.5 h-1 bg-white/80 absolute -right-[2px] top-0.8 rounded-r-[1px]" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col relative overflow-hidden w-full h-full">
            <DiagnosisProvider>
              {children}
            </DiagnosisProvider>
          </div>
          
          {/* iOS Home Indicator simulation */}
          <div className="hidden sm:block py-3 bg-white dark:bg-slate-900 text-center shrink-0 border-t border-slate-100 dark:border-slate-850">
            <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
          </div>
        </div>
      </body>
    </html>
  );
}

