'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDiagnosis, DynamicQuestion } from '@/context/DiagnosisContext';
import { SparklesIcon, MicrophoneIcon, MicrophoneOffIcon, BakingIcon, SewingIcon, GardeningIcon } from '@/components/Icons';

// Extend Window interface for SpeechRecognition
interface SpeechRecognitionEvent {
  results: SpeechRecognitionResultList;
  resultIndex: number;
}

interface SpeechRecognitionErrorEvent {
  error: string;
}

export default function DetailsPage() {
  const router = useRouter();
  const diagnosis = useDiagnosis();
  
  const [loadingAnalysis, setLoadingAnalysis] = useState(true);
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [explanation, setExplanation] = useState('');
  
  // Voice transcription state
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<ReturnType<typeof createRecognition> | null>(null);

  const [isRecognized, setIsRecognized] = useState(true);
  const [unrecognizedReason, setUnrecognizedReason] = useState('');

  // Initial AI Photo Inspection & Dynamic Question Generation
  useEffect(() => {
    if (!diagnosis.currentPhoto) {
      router.push('/camera');
      return;
    }

    let isMounted = true;

    async function analyzePhotoFirst() {
      if (diagnosis.dynamicQuestions && diagnosis.dynamicQuestions.length > 0 && diagnosis.aiVisualNotes) {
        setLoadingAnalysis(false);
        return;
      }

      setLoadingAnalysis(true);
      try {
        const response = await fetch('/api/analyze-image', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            photo: diagnosis.currentPhoto,
            category: diagnosis.currentCategory || 'baking',
          }),
        });
        const resData = await response.json();

        // Enforce smooth 1.8s inspection transition
        await new Promise((resolve) => setTimeout(resolve, 1800));

        if (isMounted && resData.success && resData.data) {
          if (resData.data.isRecognized === false) {
            setIsRecognized(false);
            setUnrecognizedReason(resData.data.unrecognizedReason || 'This photo does not appear to be a baking, sewing, or gardening project.');
          } else {
            setIsRecognized(true);
            diagnosis.setDynamicQuestions(resData.data.questions || []);
            diagnosis.setAiVisualNotes(resData.data.visualNotes || 'Visual anomalies detected.');
          }
        }
      } catch (err) {
        console.error('[AI Photo Inspection Error]:', err);
      } finally {
        if (isMounted) setLoadingAnalysis(false);
      }
    }

    analyzePhotoFirst();

    return () => {
      isMounted = false;
    };
  }, [diagnosis, router]);

  // Speech Recognition setup
  useEffect(() => {
    const SpeechRecognition = (window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    setSpeechSupported(!!SpeechRecognition);
  }, []);

  function createRecognition() {
    const SpeechRecognition = (window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (!SpeechRecognition) return null;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const recognition = new (SpeechRecognition as any)();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    return recognition;
  }

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      recognitionRef.current = null;
    }
    setIsListening(false);
  }, []);

  const startListening = useCallback(() => {
    const recognition = createRecognition();
    if (!recognition) return;

    recognitionRef.current = recognition;
    let finalTranscript = '';

    recognition.onresult = (event: SpeechRecognitionEvent) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
        } else {
          interimTranscript = transcript;
        }
      }
      setExplanation(prev => {
        const base = prev.trim();
        const newText = (finalTranscript + interimTranscript).trim();
        if (!base) return newText;
        return base + ' ' + newText;
      });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error', event.error);
      stopListening();
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
    setIsListening(true);
  }, [stopListening]);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  const handleSelectOption = (questionText: string, option: string) => {
    setAnswers((prev) => ({
      ...prev,
      [questionText]: option
    }));
  };

  const handleSubmit = () => {
    const fullAnswers = { ...answers };
    if (explanation.trim()) {
      fullAnswers['Additional Notes'] = explanation.trim();
    }
    diagnosis.setCurrentAnswers(fullAnswers);
    router.push('/diagnosis');
  };

  const renderCategoryIcon = () => {
    switch (diagnosis.currentCategory) {
      case 'sewing': return <SewingIcon size={32} className="text-[#8C4F2B] dark:text-[#E5CBB2]" />;
      case 'gardening': return <GardeningIcon size={32} className="text-[#3F7A5C] dark:text-[#A8E6CF]" />;
      default: return <BakingIcon size={32} className="text-[#8C4F2B] dark:text-[#E5CBB2]" />;
    }
  };

  // Stage 1 AI Photo Inspection Loading Screen
  if (loadingAnalysis) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white p-6 relative overflow-hidden select-none">
        <div className="relative flex items-center justify-center w-48 h-48 mb-6">
          <div className="absolute inset-0 rounded-full bg-[#8C4F2B]/20 dark:bg-[#8C4F2B]/30 blur-2xl animate-pulse" />
          <div className="absolute inset-2 rounded-full border-2 border-[#8C4F2B]/30 animate-ping" style={{ animationDuration: '2.5s' }} />
          <div className="relative w-20 h-20 bg-[#FAF2EB] dark:bg-[#2A1C14] border border-[#8C4F2B]/40 rounded-full flex items-center justify-center shadow-xl z-10">
            {renderCategoryIcon()}
          </div>
        </div>

        <div className="space-y-2 text-center max-w-[280px]">
          <span className="text-[10px] font-black uppercase tracking-wider text-[#8C4F2B] dark:text-[#E5CBB2]">
            AI Stage 1 • Photo Inspection
          </span>
          <h2 className="text-lg font-extrabold tracking-tight">
            Analyzing visual criteria...
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium leading-relaxed">
            AI is inspecting image anomalies to generate custom context questions tailored to your project.
          </p>
        </div>

        {/* Bouncing dots */}
        <div className="mt-6 flex gap-2 justify-center items-center">
          <div className="w-2 h-2 rounded-full bg-[#8C4F2B] animate-bounce [animation-delay:-0.3s]" />
          <div className="w-2 h-2 rounded-full bg-[#8C4F2B] animate-bounce [animation-delay:-0.15s]" />
          <div className="w-2 h-2 rounded-full bg-[#8C4F2B] animate-bounce" />
        </div>
      </div>
    );
  }

  // Unrecognized Image Alert Screen
  if (!isRecognized) {
    return (
      <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
        <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
          <button onClick={() => router.push('/camera')} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
            ←
          </button>
          <div className="text-center">
            <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Photo Inspection</h1>
            <p className="text-[10px] text-amber-500 font-semibold uppercase tracking-wider">Not Recognized</p>
          </div>
          <div className="w-6" />
        </div>

        <div className="flex-1 px-6 py-8 flex flex-col items-center justify-center text-center space-y-5">
          <div className="w-20 h-20 rounded-full bg-amber-100 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 flex items-center justify-center text-3xl shadow-lg border border-amber-200 dark:border-amber-800">
            ⚠️
          </div>
          <div className="space-y-2 max-w-xs">
            <h2 className="text-lg font-black text-slate-900 dark:text-white">Unrecognized Image</h2>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed font-medium">
              {unrecognizedReason || 'This photo does not appear to be related to baking, sewing, or gardening.'}
            </p>
          </div>

          <div className="w-full max-w-xs pt-4 space-y-3">
            <button
              onClick={() => {
                diagnosis.clearCurrent();
                router.push('/camera');
              }}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-all active:scale-95 text-sm"
            >
              📷 Retake / Choose New Photo
            </button>
          </div>
        </div>
      </div>
    );
  }

  const questions: DynamicQuestion[] = diagnosis.dynamicQuestions && diagnosis.dynamicQuestions.length > 0
    ? diagnosis.dynamicQuestions
    : [
        { id: 'q1', question: 'What temperature/setting was used?', options: ['Low', 'Medium / Standard', 'High'] },
        { id: 'q2', question: 'When did you first notice the issue?', options: ['During process', 'Immediately after', 'Gradually'] },
        { id: 'q3', question: 'What tools or materials were involved?', options: ['Standard materials', 'Custom/Substituted', 'Old/Expired'] }
      ];

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <div className="text-center">
          <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Context Questions</h1>
          <p className="text-[10px] text-slate-450 dark:text-slate-350 font-semibold uppercase tracking-wider">Step 3 of 3</p>
        </div>
        <div className="w-6" />
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 shrink-0">
        <div className="w-full h-full bg-blue-600 rounded-r-full" />
      </div>

      <div className="flex-1 px-5 py-6 space-y-6 overflow-y-auto">
        {/* AI Initial Visual Inspection Banner */}
        {diagnosis.aiVisualNotes && (
          <div className="bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-amber-500/10 border border-blue-500/20 rounded-2xl p-4 shadow-sm flex items-start gap-3">
            <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
              <SparklesIcon size={16} />
            </div>
            <div className="min-w-0">
              <h4 className="text-[10px] font-black uppercase tracking-wider text-blue-600 dark:text-blue-400">
                AI Visual Observation
              </h4>
              <p className="text-xs text-slate-800 dark:text-slate-200 mt-1 font-semibold leading-relaxed">
                {diagnosis.aiVisualNotes}
              </p>
            </div>
          </div>
        )}

        {/* Dynamic Image-Specific Questions */}
        {questions.map((q, idx) => (
          <div key={q.id} className="space-y-3">
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider">
              Question {idx + 1}: {q.question}
            </label>
            <div className="flex flex-wrap gap-2">
              {q.options.map((opt) => {
                const isSelected = answers[q.question] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => handleSelectOption(q.question, opt)}
                    className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border active:scale-95 ${
                      isSelected
                        ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                        : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-750'
                    }`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </div>
        ))}

        {/* User observations explanation input with voice */}
        <div className="space-y-3 pt-2 pb-6">
          <label className="block text-xs font-bold text-slate-400 dark:text-slate-350 uppercase tracking-wider">
            Explain progress or notes (Optional)
          </label>
          <div className="aurora-border-glow">
            <div className="aurora-input !p-0 overflow-hidden bg-[#FAF2EB] dark:bg-slate-800" style={{ position: 'relative' }}>
              <textarea
                value={explanation}
                onChange={(e) => setExplanation(e.target.value)}
                placeholder={isListening ? "Speak now... your words will appear here" : "Describe your progress, soil wetness, climate details, fabric type, or steps already tried..."}
                className="w-full min-h-[100px] resize-none bg-transparent outline-none border-none text-[13px] p-3 pb-10 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-400 font-sans"
              />

              {/* Bottom bar inside the box: waveform left + mic right */}
              <div style={{ position: 'absolute', bottom: '8px', left: '12px', right: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                {isListening ? (
                  <div className="flex items-end gap-[3px]">
                    <span className="w-[3px] h-2 rounded-full animate-pulse bg-[#8C4F2B]" />
                    <span className="w-[3px] h-3.5 rounded-full animate-pulse bg-[#3F7A5C]" style={{ animationDelay: '150ms' }} />
                    <span className="w-[3px] h-2.5 rounded-full animate-pulse bg-[#8C4F2B]" style={{ animationDelay: '300ms' }} />
                    <span className="w-[3px] h-4 rounded-full animate-pulse bg-[#3F7A5C]" style={{ animationDelay: '100ms' }} />
                    <span className="text-[10px] font-extrabold text-[#8C4F2B] dark:text-[#E5CBB2] ml-1.5 animate-pulse uppercase tracking-wider">Listening...</span>
                  </div>
                ) : (
                  <span className="text-[10px] font-semibold text-[#8C4F2B]/60 dark:text-slate-400">
                    {speechSupported ? "Tap mic to speak notes" : "Type your notes"}
                  </span>
                )}

                {speechSupported && (
                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`p-2 rounded-full transition-all shadow-md active:scale-90 flex items-center justify-center ${
                      isListening
                        ? 'bg-red-500 text-white animate-pulse'
                        : 'bg-[#3F7A5C] text-white hover:bg-[#34664c]'
                    }`}
                    title={isListening ? "Stop listening" : "Start voice input"}
                  >
                    {isListening ? <MicrophoneOffIcon size={14} /> : <MicrophoneIcon size={14} />}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Control Actions */}
      <div className="bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 px-5 py-4 shrink-0 flex gap-4">
        <button
          type="button"
          onClick={() => router.back()}
          className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-200 font-bold py-3.5 rounded-xl transition-colors text-sm"
        >
          Back
        </button>
        <button
          type="button"
          onClick={handleSubmit}
          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3.5 rounded-xl shadow-md transition-colors text-sm active:scale-95"
        >
          Get Diagnosis
        </button>
      </div>
    </div>
  );
}
