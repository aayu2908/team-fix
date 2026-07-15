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
        <div className="w-full max-w-md h-full md:h-[812px] md:max-h-[95vh] bg-white dark:bg-slate-900 md:rounded-[40px] md:shadow-2xl md:border-[10px] md:border-slate-800 dark:md:border-slate-800 overflow-hidden relative flex flex-col">
          {/* Mobile Status Bar simulation on desktop */}
          <div className="hidden md:flex justify-between items-center px-6 py-2 bg-slate-900 text-white/80 text-xs select-none">
            <span>9:41</span>
            <div className="w-24 h-4 bg-black rounded-full absolute left-1/2 -translate-x-1/2 top-1" />
            <div className="flex gap-1.5 items-center">
              <span>📶</span>
              <span>🔋</span>
            </div>
          </div>
          
          <div className="flex-1 flex flex-col relative overflow-hidden">
            <DiagnosisProvider>
              {children}
            </DiagnosisProvider>
          </div>
          
          {/* Mobile Home Indicator simulation on desktop */}
          <div className="hidden md:block py-2 bg-white dark:bg-slate-900 text-center">
            <div className="w-32 h-1 bg-slate-300 dark:bg-slate-700 rounded-full mx-auto" />
          </div>
        </div>
      </body>
    </html>
  );
}

