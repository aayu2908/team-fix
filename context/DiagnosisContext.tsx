'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface DiagnosisEntry {
  id: string;
  photo: string;
  category: string;
  contextAnswers: { [key: string]: string };
  diagnosis: {
    issue: string;
    cause: string;
    fix: string;
    prevention?: string;
    confidence: number;
    steps?: string[];
    videoUrl?: string;
    videoTitle?: string;
  };
  timestamp: number;
}

export interface FeedbackLog {
  id: string;
  timestamp: number;
  category: string;
  diagnosisIssue: string;
  reason: string;
  details: string;
}

export const translations: { [key: string]: { [key: string]: string } } = {
  en: {
    home: "Home",
    diagnose: "Diagnose",
    history: "History",
    title: "Fix It",
    subtitle: "Turn your project flops into clean fixes",
    helpTour: "Help Tour",
    wrong: "Did something go wrong?",
    cameraDesc: "Take a photo of your baking, sewing, or gardening fail to diagnose the issue instantly.",
    startBtn: "Start New Diagnosis",
    bookmarkWidget: "Useful Tips Bookmarked",
    bookmarkSub: "Best advice for your home hobbies",
    recentTitle: "Recent Diagnostics",
    viewAll: "View All",
    noFailures: "No past failures saved",
    noFailuresSub: "Your diagnostic history will appear here once saved",
    savedHistory: "Saved History",
    noSavedHist: "No saved diagnoses",
    noSavedSub: "Scan a project to diagnose failures and save them here.",
    deleteConfirm: "Are you sure you want to delete this entry?",
    deleteBtn: "Delete",
    confidence: "Scan Confidence",
    primaryFix: "The Primary Fix",
    whyHappened: "Why it happened",
    resolutionGuide: "Step-by-Step Resolution Guide",
    otherCauses: "Other Possible Causes",
    tutorial: "Recommended Tutorial",
    feedbackLink: "Didn't help? Give Feedback",
    similarLink: "View Similar Cases",
    shareTip: "Share Diagnosis",
    cancel: "Cancel",
    saveHistory: "Save to History",
    language: "Language",
    selectLanguage: "Select Language"
  },
  es: {
    home: "Inicio",
    diagnose: "Diagnosticar",
    history: "Historial",
    title: "Fix It",
    subtitle: "Convierte tus fallas de proyectos en soluciones limpias",
    helpTour: "Guía de ayuda",
    wrong: "¿Algo salió mal?",
    cameraDesc: "Toma una foto de tu error al hornear, coser o hacer jardinería para diagnosticar el problema al instante.",
    startBtn: "Iniciar Nuevo Diagnóstico",
    bookmarkWidget: "Consejos útiles guardados",
    bookmarkSub: "Los mejores consejos para tus pasatiempos en casa",
    recentTitle: "Diagnósticos Recientes",
    viewAll: "Ver todo",
    noFailures: "No hay fallas guardadas",
    noFailuresSub: "Tu historial de diagnóstico aparecerá aquí una vez guardado",
    savedHistory: "Historial Guardado",
    noSavedHist: "No hay diagnósticos guardados",
    noSavedSub: "Escanea un proyecto para diagnosticar fallas y guardarlas aquí.",
    deleteConfirm: "¿Estás seguro de que deseas eliminar esta entrada?",
    deleteBtn: "Eliminar",
    confidence: "Confianza de Escaneo",
    primaryFix: "La Solución Principal",
    whyHappened: "Por qué sucedió",
    resolutionGuide: "Guía de resolución paso a paso",
    otherCauses: "Otras causas posibles",
    tutorial: "Tutorial recomendado",
    feedbackLink: "¿No ayudó? Enviar comentarios",
    similarLink: "Ver casos similares",
    shareTip: "Compartir Diagnóstico",
    cancel: "Cancelar",
    saveHistory: "Guardar en el Historial",
    language: "Idioma",
    selectLanguage: "Seleccionar Idioma"
  },
  fr: {
    home: "Accueil",
    diagnose: "Diagnostiquer",
    history: "Historique",
    title: "Fix It",
    subtitle: "Transformez vos ratés de projet en solutions propres",
    helpTour: "Guide d'aide",
    wrong: "Quelque chose a mal tourné ?",
    cameraDesc: "Prenez une photo de votre raté de pâtisserie, couture ou jardinage pour diagnostiquer le problème instantanément.",
    startBtn: "Démarrer le diagnostic",
    bookmarkWidget: "Conseils utiles enregistrés",
    bookmarkSub: "Meilleurs conseils pour vos loisirs à la maison",
    recentTitle: "Diagnostics Récents",
    viewAll: "Voir tout",
    noFailures: "Aucun échec enregistré",
    noFailuresSub: "Votre historique de diagnostic apparaîtra ici une fois enregistré",
    savedHistory: "Historique Enregistré",
    noSavedHist: "Aucun diagnostic enregistré",
    noSavedSub: "Scannez un projet pour diagnostiquer les échecs et les enregistrer ici.",
    deleteConfirm: "Êtes-vous sûr de vouloir supprimer cette entrée ?",
    deleteBtn: "Supprimer",
    confidence: "Confiance du scan",
    primaryFix: "La solution principale",
    whyHappened: "Pourquoi c'est arrivé",
    resolutionGuide: "Guide de résolution étape par étape",
    otherCauses: "Autres causes possibles",
    tutorial: "Tutoriel recommandé",
    feedbackLink: "Cela n'a pas aidé ? Donner des commentaires",
    similarLink: "Voir les cas similaires",
    shareTip: "Partager le diagnostic",
    cancel: "Annuler",
    saveHistory: "Enregistrer dans l'historique",
    language: "Langue",
    selectLanguage: "Choisir la langue"
  }
};

interface DiagnosisContextType {
  currentPhoto: string | null;
  setCurrentPhoto: (photo: string | null) => void;
  currentCategory: string;
  setCurrentCategory: (category: string) => void;
  currentAnswers: { [key: string]: string };
  setCurrentAnswers: (answers: { [key: string]: string }) => void;
  currentDiagnosis: DiagnosisEntry['diagnosis'] | null;
  setCurrentDiagnosis: (diagnosis: DiagnosisEntry['diagnosis'] | null) => void;
  history: DiagnosisEntry[];
  savedAdvice: { id: string; title: string; tip: string; category: string }[];
  feedbackLogs: FeedbackLog[];
  saveDiagnosis: () => void;
  deleteDiagnosis: (id: string) => void;
  saveAdviceTip: (title: string, tip: string, category: string) => void;
  addFeedback: (reason: string, details: string) => void;
  clearCurrent: () => void;
  language: string;
  setLanguage: (lang: string) => void;
  t: (key: string) => string;
}

const DiagnosisContext = createContext<DiagnosisContextType | undefined>(undefined);

const PRESEEDED_HISTORY: DiagnosisEntry[] = [
  {
    id: 'seed-gardening',
    photo: 'https://images.unsplash.com/photo-1599599810769-bcde5a160d32?w=400&q=80',
    category: 'gardening',
    contextAnswers: {
      'What did you plant?': 'Tomato Seedlings',
      'Water & sunlight?': 'Wet soil + shade',
      'When did problem start?': 'Gradually over weeks'
    },
    diagnosis: {
      issue: 'Leggy Seedlings',
      cause: 'Insufficient light forcing seedlings to stretch toward the light source.',
      fix: 'Move seedlings closer to a window, or place a grow light 2-3 inches directly above them.',
      prevention: 'Provide 14-16 hours of bright light daily from the moment seeds germinate.',
      confidence: 89,
      steps: [
        'Position grow lights 2-3 inches above seedling tops',
        'Keep lights on for 14-16 hours per day using a timer',
        'Gently brush hands over tops to encourage stem thickness',
        'Ensure ambient temperature is cool (60-65°F) to slow elongation'
      ],
      videoUrl: 'https://www.youtube.com/watch?v=9_iWswvV_Zc',
      videoTitle: 'How to Fix Leggy Seedlings'
    },
    timestamp: Date.now() - 24 * 60 * 60 * 1000 * 2 // 2 days ago
  },
  {
    id: 'seed-baking',
    photo: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&q=80',
    category: 'baking',
    contextAnswers: {
      'What were you baking?': 'Chocolate Cake',
      'What temperature?': 'Medium / Standard',
      'How long did it bake?': '35 minutes'
    },
    diagnosis: {
      issue: 'Sunken Cake Center',
      cause: 'Oven door opened too early, releasing heat and sinking the rising structure.',
      fix: 'Bake for 5 more minutes without opening the door; check with a toothpick.',
      prevention: 'Do not open the oven door during the first 75% of the baking time.',
      confidence: 92,
      steps: [
        'Calibrate oven temp using an internal thermometer',
        'Reduce baking powder by 1/4 tsp to prevent excess gas',
        'Do not disturb cake until structural crumb sets'
      ],
      videoUrl: 'https://www.youtube.com/watch?v=S012tQ9L4-w',
      videoTitle: 'Why Cakes Sink in the Middle'
    },
    timestamp: Date.now() - 24 * 60 * 60 * 1000 // 1 day ago
  },
  {
    id: 'seed-sewing',
    photo: 'https://images.unsplash.com/photo-1605797141072-05f2122b51fa?w=400&q=80',
    category: 'sewing',
    contextAnswers: {
      'What type of project?': 'Garment',
      'What fabric?': 'Woven Cotton',
      'What went wrong?': 'Tangled threads'
    },
    diagnosis: {
      issue: "Bird's Nest (Tangled Thread)",
      cause: 'Upper thread tension is completely loose or machine was threaded with the presser foot down.',
      fix: 'Rethread the machine completely with the presser foot raised, and check bobbin orientation.',
      prevention: 'Always raise the presser foot when threading the upper needle to seat thread in tension discs.',
      confidence: 94,
      steps: [
        'Raise the presser foot lever fully before threading',
        'Floss thread firmly into the upper tension discs',
        'Check that the bobbin unwinds in the correct direction (forming a P)',
        'Test stitch on scrap fabric before returning to project'
      ],
      videoUrl: 'https://www.youtube.com/watch?v=R9j0D_g7_g4',
      videoTitle: 'How to Fix Sewing Thread Bunching'
    },
    timestamp: Date.now() - 3 * 60 * 60 * 1000 // 3 hours ago
  }
];

export function DiagnosisProvider({ children }: { children: React.ReactNode }) {
  const [currentPhoto, setCurrentPhoto] = useState<string | null>(null);
  const [currentCategory, setCurrentCategory] = useState('');
  const [currentAnswers, setCurrentAnswers] = useState<{ [key: string]: string }>({});
  const [currentDiagnosis, setCurrentDiagnosis] = useState<DiagnosisEntry['diagnosis'] | null>(null);
  const [history, setHistory] = useState<DiagnosisEntry[]>([]);
  const [savedAdvice, setSavedAdvice] = useState<{ id: string; title: string; tip: string; category: string }[]>([]);
  const [feedbackLogs, setFeedbackLogs] = useState<FeedbackLog[]>([]);
  
  // Language translation state
  const [language, setLanguageState] = useState('en');

  // Load initial data on mount
  useEffect(() => {
    const localHistory = localStorage.getItem('fixit_history');
    if (localHistory) {
      setHistory(JSON.parse(localHistory));
    } else {
      setHistory(PRESEEDED_HISTORY);
      localStorage.setItem('fixit_history', JSON.stringify(PRESEEDED_HISTORY));
    }

    const localAdvice = localStorage.getItem('fixit_advice');
    if (localAdvice) {
      setSavedAdvice(JSON.parse(localAdvice));
    }

    const localLang = localStorage.getItem('fixit_lang');
    if (localLang) {
      setLanguageState(localLang);
    }
  }, []);

  const setLanguage = (lang: string) => {
    setLanguageState(lang);
    localStorage.setItem('fixit_lang', lang);
  };

  const t = (key: string): string => {
    const langDict = translations[language] || translations['en'];
    return langDict[key] || translations['en'][key] || key;
  };

  const saveDiagnosis = () => {
    if (currentPhoto && currentDiagnosis) {
      const entry: DiagnosisEntry = {
        id: Date.now().toString(),
        photo: currentPhoto,
        category: currentCategory,
        contextAnswers: currentAnswers,
        diagnosis: currentDiagnosis,
        timestamp: Date.now(),
      };
      const newHistory = [entry, ...history];
      setHistory(newHistory);
      localStorage.setItem('fixit_history', JSON.stringify(newHistory));
      clearCurrent();
    }
  };

  const deleteDiagnosis = (id: string) => {
    const newHistory = history.filter((e) => e.id !== id);
    setHistory(newHistory);
    localStorage.setItem('fixit_history', JSON.stringify(newHistory));
  };

  const saveAdviceTip = (title: string, tip: string, category: string) => {
    if (savedAdvice.some((item) => item.tip === tip)) return;

    const newAdvice = [
      ...savedAdvice,
      { id: Date.now().toString(), title, tip, category }
    ];
    setSavedAdvice(newAdvice);
    localStorage.setItem('fixit_advice', JSON.stringify(newAdvice));
  };

  const addFeedback = (reason: string, details: string) => {
    const log: FeedbackLog = {
      id: Date.now().toString(),
      timestamp: Date.now(),
      category: currentCategory || 'unknown',
      diagnosisIssue: currentDiagnosis?.issue || 'none',
      reason,
      details
    };
    const newLogs = [log, ...feedbackLogs];
    setFeedbackLogs(newLogs);
    localStorage.setItem('fixit_feedback', JSON.stringify(newLogs));
  };

  const clearCurrent = () => {
    setCurrentPhoto(null);
    setCurrentCategory('');
    setCurrentAnswers({});
    setCurrentDiagnosis(null);
  };

  return (
    <DiagnosisContext.Provider
      value={{
        currentPhoto,
        setCurrentPhoto,
        currentCategory,
        setCurrentCategory,
        currentAnswers,
        setCurrentAnswers,
        currentDiagnosis,
        setCurrentDiagnosis,
        history,
        savedAdvice,
        feedbackLogs,
        saveDiagnosis,
        deleteDiagnosis,
        saveAdviceTip,
        addFeedback,
        clearCurrent,
        language,
        setLanguage,
        t
      }}
    >
      {children}
    </DiagnosisContext.Provider>
  );
}

export function useDiagnosis() {
  const context = useContext(DiagnosisContext);
  if (!context) {
    throw new Error('useDiagnosis must be used within a DiagnosisProvider');
  }
  return context;
}
