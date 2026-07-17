'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { useDiagnosis } from '@/context/DiagnosisContext';
import { MicrophoneIcon, MicrophoneOffIcon } from '@/components/Icons';

interface QuestionSchema {
  id: string;
  question: string;
  options: string[];
}

const categoryQuestions: { [key: string]: QuestionSchema[] } = {
  baking: [
    {
      id: 'item',
      question: 'What were you baking?',
      options: ['Cake', 'Cookies', 'Bread', 'Pastry']
    },
    {
      id: 'temp',
      question: 'What temperature was the oven?',
      options: ['Low (275-325°F)', 'Medium (350-375°F)', 'High (400°F+)']
    },
    {
      id: 'duration',
      question: 'How long did it bake?',
      options: ['Under 15 mins', '15-30 mins', '30-60 mins', 'Over 60 mins']
    }
  ],
  sewing: [
    {
      id: 'project',
      question: 'What type of project?',
      options: ['Garment', 'Quilting', 'Home Decor', 'Accessory']
    },
    {
      id: 'fabric',
      question: 'What fabric was used?',
      options: ['Woven Cotton', 'Knit / Stretch', 'Denim / Canvas', 'Silk / Delicate']
    },
    {
      id: 'issue',
      question: 'What exactly went wrong?',
      options: ['Tangled threads', 'Puckered seams', 'Skipped stitches', 'Broken needle']
    }
  ],
  gardening: [
    {
      id: 'plant',
      question: 'What did you plant?',
      options: ['Vegetables', 'Flowers', 'Houseplants', 'Herbs']
    },
    {
      id: 'conditions',
      question: 'Water & sunlight conditions?',
      options: ['Wet soil + shade', 'Dry soil + bright sun', 'Moist soil + medium light']
    },
    {
      id: 'timing',
      question: 'When did the problem start?',
      options: ['Suddenly overnight', 'Gradually over weeks', 'Since germinating']
    }
  ]
};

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
  const [answers, setAnswers] = useState<{ [key: string]: string }>({});
  const [explanation, setExplanation] = useState('');
  
  // Voice transcription state
  const [isListening, setIsListening] = useState(false);
  const [speechSupported, setSpeechSupported] = useState(false);
  const recognitionRef = useRef<ReturnType<typeof createRecognition> | null>(null);

  // Check browser support on mount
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
      // Append transcribed text to existing explanation
      setExplanation(prev => {
        const base = prev.trim();
        const newText = (finalTranscript + interimTranscript).trim();
        if (!base) return newText;
        return base + ' ' + newText;
      });
    };

    recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
      console.error('Speech recognition error:', event.error);
      stopListening();
    };

    recognition.onend = () => {
      setIsListening(false);
      recognitionRef.current = null;
    };

    recognition.start();
    setIsListening(true);
  }, [stopListening]);

  const toggleListening = useCallback(() => {
    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  }, [isListening, startListening, stopListening]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  if (!diagnosis.currentPhoto) {
    router.push('/camera');
    return null;
  }

  const questions = categoryQuestions[diagnosis.currentCategory] || [];
  const isComplete = questions.every((q) => answers[q.question]);

  const handleSelectOption = (questionText: string, optionValue: string) => {
    setAnswers({ ...answers, [questionText]: optionValue });
  };

  const handleSubmit = () => {
    if (isComplete) {
      stopListening();
      const finalAnswers = { ...answers };
      if (explanation.trim()) {
        finalAnswers['observations'] = explanation;
      }
      diagnosis.setCurrentAnswers(finalAnswers);
      router.push('/diagnosis');
    }
  };

  return (
    <div className="w-full h-full flex flex-col bg-slate-50 dark:bg-slate-900 overflow-hidden">
      {/* Header */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 px-4 py-4 flex items-center justify-between shrink-0">
        <button onClick={() => router.back()} className="text-xl font-bold p-1 text-slate-400 hover:text-slate-900 dark:hover:text-white">
          ←
        </button>
        <div className="text-center">
          <h1 className="text-sm font-bold text-slate-850 dark:text-slate-100">Context Questions</h1>
          <p className="text-[10px] text-slate-450 dark:text-slate-500 font-semibold uppercase tracking-wider">Step 3 of 3</p>
        </div>
        <div className="w-6" />
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1 bg-slate-100 dark:bg-slate-800 shrink-0">
        <div className="w-full h-full bg-blue-600 rounded-r-full" />
      </div>

      {/* Form Area */}
      <div className="flex-1 px-5 py-6 space-y-6 overflow-y-auto">
        <div className="bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 p-4 rounded-2xl flex items-center gap-3 shadow-sm shrink-0">
          <img src={diagnosis.currentPhoto} alt="Failure preview" className="w-12 h-12 object-cover rounded-lg bg-slate-100 shrink-0" />
          <div>
            <h3 className="text-xs font-bold text-slate-450 dark:text-slate-400 uppercase tracking-wider">Category Selected</h3>
            <p className="text-sm font-bold text-slate-900 dark:text-white capitalize">{diagnosis.currentCategory}</p>
          </div>
        </div>

        <div className="space-y-6 pb-6">
          {questions.map((q, qIndex) => (
            <div key={q.id} className="space-y-3">
              <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                Question {qIndex + 1}: {q.question}
              </label>
              
              <div className="flex flex-wrap gap-2.5">
                {q.options.map((opt) => {
                  const isSelected = answers[q.question] === opt;
                  return (
                    <button
                      key={opt}
                      onClick={() => handleSelectOption(q.question, opt)}
                      className={`px-4 py-2.5 rounded-full text-xs font-bold transition-all active:scale-95 text-left border ${
                        isSelected
                          ? 'bg-blue-600 text-white border-blue-600 shadow-sm'
                          : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-350 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-750'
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
            <label className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Explain progress or notes (Optional)
            </label>
            <div className="aurora-border-glow">
              <div className="aurora-input !p-0 overflow-hidden" style={{ position: 'relative' }}>
                <textarea
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder={isListening ? "Speak now... your words will appear here" : "Describe your progress, soil wetness, climate details, fabric type, or steps already tried..."}
                  className="w-full min-h-[100px] resize-none bg-transparent outline-none border-none text-[13px] p-3 pb-10"
                  style={{ fontFamily: 'inherit', color: 'inherit' }}
                />

                {/* Bottom bar inside the box: waveform left + mic right */}
                <div style={{ position: 'absolute', bottom: '8px', left: '12px', right: '12px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  {/* Waveform (only when listening) */}
                  {isListening ? (
                    <div className="flex items-end gap-[3px]">
                      <span className="w-[3px] h-2 rounded-full animate-pulse" style={{ backgroundColor: '#8C4F2B' }} />
                      <span className="w-[3px] h-3.5 rounded-full animate-pulse" style={{ backgroundColor: '#3F7A5C', animationDelay: '150ms' }} />
                      <span className="w-[3px] h-2.5 rounded-full animate-pulse" style={{ backgroundColor: '#8C4F2B', animationDelay: '300ms' }} />
                      <span className="w-[3px] h-4 rounded-full animate-pulse" style={{ backgroundColor: '#3F7A5C', animationDelay: '100ms' }} />
                      <span className="w-[3px] h-2 rounded-full animate-pulse" style={{ backgroundColor: '#8C4F2B', animationDelay: '250ms' }} />
                      <span className="text-[9px] font-bold uppercase tracking-wider ml-1.5" style={{ color: '#8C4F2B' }}>Listening</span>
                    </div>
                  ) : (
                    <div />
                  )}

                  {/* Mic button */}
                  {speechSupported && (
                    <button
                      onClick={toggleListening}
                      type="button"
                      className={`w-8 h-8 rounded-full flex items-center justify-center transition-all active:scale-90 shrink-0 ${
                        isListening
                          ? 'aurora-mic-active shadow-lg'
                          : 'aurora-mic-idle hover:scale-110'
                      }`}
                      title={isListening ? 'Stop recording' : 'Voice input'}
                    >
                      {isListening ? (
                        <MicrophoneOffIcon size={15} className="text-white" />
                      ) : (
                        <MicrophoneIcon size={15} className="text-white" />
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="shrink-0 border-t border-slate-150 dark:border-slate-800 px-5 py-4 flex gap-4 bg-white dark:bg-slate-900">
        <button
          onClick={() => router.back()}
          className="flex-1 border border-slate-250 dark:border-slate-700 text-slate-700 dark:text-slate-350 font-bold py-3.5 rounded-xl transition-colors text-sm"
        >
          Back
        </button>
        <button
          onClick={handleSubmit}
          disabled={!isComplete}
          className={`flex-1 font-bold py-3.5 rounded-xl transition-all shadow-md text-sm ${
            isComplete
              ? 'bg-blue-600 hover:bg-blue-700 text-white active:scale-95'
              : 'bg-slate-200 dark:bg-slate-800 text-slate-400 dark:text-slate-650 cursor-not-allowed shadow-none'
          }`}
        >
          Get Diagnosis
        </button>
      </div>
    </div>
  );
}
