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
  hi: {
    home: "मुख्य पृष्ठ",
    diagnose: "जांच करें",
    history: "इतिहास",
    title: "Fix It",
    subtitle: "प्रोजेक्ट की गलतियों को सही सुधारों में बदलें",
    helpTour: "मदद टूर",
    wrong: "क्या कुछ गलत हुआ?",
    cameraDesc: "समस्या का तुरंत निदान करने के लिए अपने बेकिंग, सिलाई, या बागवानी की विफलता की एक तस्वीर लें।",
    startBtn: "नया निदान शुरू करें",
    bookmarkWidget: "उपयोगी सुझाव बुकमार्क किए गए",
    bookmarkSub: "आपके घरेलू शौक के लिए सबसे अच्छी सलाह",
    recentTitle: "हाल के निदान",
    viewAll: "सभी देखें",
    noFailures: "कोई पुराना इतिहास नहीं है",
    noFailuresSub: "सुरक्षित होने के बाद आपका इतिहास यहाँ दिखाई देगा",
    savedHistory: "सुरक्षित इतिहास",
    noSavedHist: "कोई सुरक्षित निदान नहीं है",
    noSavedSub: "विफलताओं का निदान करने और उन्हें यहाँ सुरक्षित करने के लिए स्कैन करें।",
    deleteConfirm: "क्या आप वाकई इस प्रविष्टि को हटाना चाहते हैं?",
    deleteBtn: "हटाएं",
    confidence: "स्कैन विश्वसनीयता",
    primaryFix: "मुख्य सुधार",
    whyHappened: "यह क्यों हुआ",
    resolutionGuide: "चरण-दर-चरण समाधान गाइड",
    otherCauses: "अन्य संभावित कारण",
    tutorial: "अनुशंसित ट्यूटोरियल",
    feedbackLink: "मदद नहीं मिली? प्रतिक्रिया दें",
    similarLink: "समान मामले देखें",
    shareTip: "निदान साझा करें",
    cancel: "रद्द करें",
    saveHistory: "इतिहास में सुरक्षित करें",
    language: "भाषा",
    selectLanguage: "भाषा चुनें"
  },
  ta: {
    home: "முகப்பு",
    diagnose: "கண்டறி",
    history: "வரலாறு",
    title: "Fix It",
    subtitle: "உங்கள் திட்டத் தோல்விகளை எளிய தீர்வுகளாக மாற்றுங்கள்",
    helpTour: "உதவி வழிகாட்டி",
    wrong: "ஏதாவது தவறு நடந்ததா?",
    cameraDesc: "பிரச்சனையை உடனே கண்டறிய உங்கள் பேக்கிங், தையல் அல்லது தோட்டக்கலை தோல்வியின் புகைப்படத்தை எடுக்கவும்.",
    startBtn: "புதிய கண்டறிதலைத் தொடங்கு",
    bookmarkWidget: "சேமிக்கப்பட்ட பயனுள்ள குறிப்புகள்",
    bookmarkSub: "உங்கள் வீட்டு பொழுதுபோக்குகளுக்கான சிறந்த ஆலோசனை",
    recentTitle: "சமீபத்திய கண்டறிதல்கள்",
    viewAll: "அனைத்தையும் காண்க",
    noFailures: "சேமிக்கப்பட்ட தோல்விகள் எதுவுமில்லை",
    noFailuresSub: "சேமித்தவுடன் உங்கள் கண்டறிதல் வரலாறு இங்கே தோன்றும்",
    savedHistory: "சேமிக்கப்பட்ட வரலாறு",
    noSavedHist: "சேமிக்கப்பட்ட கண்டறிதல்கள் எதுவுமில்லை",
    noSavedSub: "தோல்விகளைக் கண்டறிந்து அவற்றை இங்கே சேமிக்க ஒரு திட்டத்தை ஸ்கேன் செய்யவும்.",
    deleteConfirm: "இந்த பதிவை நிச்சயமாக நீக்க விரும்புகிறீர்களா?",
    deleteBtn: "நீக்கு",
    confidence: "ஸ்கேன் துல்லியம்",
    primaryFix: "முக்கிய தீர்வு",
    whyHappened: "இது ஏன் நடந்தது",
    resolutionGuide: "படிப்படியான வழிகாட்டி",
    otherCauses: "பிற சாத்தியமான காரணங்கள்",
    tutorial: "பரிந்துரைக்கப்படும் பயிற்சி",
    feedbackLink: "உதவவில்லையா? கருத்து தெரிவிக்கவும்",
    similarLink: "இதே போன்ற வழக்குகளைக் காண்க",
    shareTip: "பகிர்ந்து கொள்ளவும்",
    cancel: "ரத்து செய்",
    saveHistory: "வரலாற்றில் சேமிக்கவும்",
    language: "மொழி",
    selectLanguage: "மொழியைத் தேர்ந்தெடுக்கவும்"
  },
  te: {
    home: "హోమ్",
    diagnose: "విశ్లేషించు",
    history: "చరిత్ర",
    title: "Fix It",
    subtitle: "మీ ప్రాజెక్ట్ వైఫల్యాలను చక్కటి పరిష్కారాలుగా మార్చండి",
    helpTour: "సహాయ మార్గదర్శి",
    wrong: "ఏదైనా తప్పు జరిగిందా?",
    cameraDesc: "సమస్యను త్వరగా గుర్తించడానికి మీ బేకింగ్, కుట్టుపని లేదా తోటపని వైఫల్యం యొక్క ఫోటోను తీసుకోండి.",
    startBtn: "కొత్త విశ్లేషణ ప్రారంభించండి",
    bookmarkWidget: "సేవ్ చేసిన ఉపయోగకరమైన చిట్కాలు",
    bookmarkSub: "మీ ఇంటి హాబీల కోసం ఉత్తమ సలహా",
    recentTitle: "ఇటీవలి విశ్లేషణలు",
    viewAll: "అన్నీ చూడండి",
    noFailures: "సేవ్ చేసిన వైఫల్యాలు లేవు",
    noFailuresSub: "సేవ్ చేసిన తర్వాత మీ విశ్లేషణ చరిత్ర ఇక్కడ కనిపిస్తుంది",
    savedHistory: "సేవ్ చేసిన చరిత్ర",
    noSavedHist: "సేవ్ చేసిన విశ్లేషణలు లేవు",
    noSavedSub: "వైఫల్యాలను గుర్తించి, వాటిని ఇక్కడ సేవ్ చేయడానికి స్కాన్ చేయండి.",
    deleteConfirm: "మీరు నిజంగా ఈ వివరాలను తొలగించాలనుకుంటున్నారా?",
    deleteBtn: "తొలగించు",
    confidence: "స్కాన్ ఖచ్చితత్వం",
    primaryFix: "ప్రధాన పరిష్కారం",
    whyHappened: "ఇది ఎందుకు జరిగింది",
    resolutionGuide: "దశల వారీ పరిష్కార మార్గదర్శి",
    otherCauses: "ఇతర సంభావ్య కారణాలు",
    tutorial: "సిఫార్సు చేయబడిన ట్యుటోరియల్",
    feedbackLink: "సహాయం చేయలేదా? అభిప్రాయాన్ని పంచుకోండి",
    similarLink: "ఇలాంటి కేసులను చూడండి",
    shareTip: "వివరాలను పంచుకోండి",
    cancel: "రద్దు చేయి",
    saveHistory: "చరిత్రలో సేవ్ చేయి",
    language: "భాష",
    selectLanguage: "భాషను ఎంచుకోండి"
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

export interface DynamicQuestion {
  id: string;
  question: string;
  options: string[];
}

interface DiagnosisContextType {
  currentPhoto: string | null;
  setCurrentPhoto: (photo: string | null) => void;
  currentCategory: string;
  setCurrentCategory: (category: string) => void;
  currentAnswers: { [key: string]: string };
  setCurrentAnswers: (answers: { [key: string]: string }) => void;
  dynamicQuestions: DynamicQuestion[];
  setDynamicQuestions: (questions: DynamicQuestion[]) => void;
  aiVisualNotes: string;
  setAiVisualNotes: (notes: string) => void;
  currentDiagnosis: DiagnosisEntry['diagnosis'] | null;
  setCurrentDiagnosis: (diagnosis: DiagnosisEntry['diagnosis'] | null) => void;
  history: DiagnosisEntry[];
  savedAdvice: { id: string; title: string; tip: string; category: string }[];
  feedbackLogs: FeedbackLog[];
  saveDiagnosis: (diagnosisData?: DiagnosisEntry['diagnosis']) => void;
  deleteDiagnosis: (id: string) => void;
  saveAdviceTip: (title: string, tip: string, category: string) => void;
  deleteAdviceTip: (id: string) => void;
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
    photo: 'data:image/svg+xml;utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 300\' fill=\'none\'%3E%3Crect width=\'400\' height=\'300\' rx=\'16\' fill=\'%23FAF2EB\'/%3E%3Cpath d=\'M150 170h100l-15 50h-70l-15-50z\' fill=\'%238C4F2B\'/%3E%3Cpath d=\'M170 170c-5-20-15-30-25-30M200 170c0-25-10-35-15-35M230 170c10-20 5-30-5-30\' stroke=\'%233F7A5C\' stroke-width=\'4\' stroke-linecap=\'round\' fill=\'none\'/%3E%3Ctext x=\'200\' y=\'250\' fill=\'%238C4F2B\' font-family=\'sans-serif\' font-size=\'16\' font-weight=\'bold\' text-anchor=\'middle\'%3ELeggy Seedlings Fail%3C/text%3E%3C/svg%3E',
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
    photo: 'data:image/svg+xml;utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 300\' fill=\'none\'%3E%3Crect width=\'400\' height=\'300\' rx=\'16\' fill=\'%23FAF2EB\'/%3E%3Cpath d=\'M100 180h200v40H100z\' fill=\'%23E5CBB2\'/%3E%3Cpath d=\'M110 180c40-15 70-15 90 0s50 15 90 0v-30H110v30z\' fill=\'%238C4F2B\'/%3E%3Cpath d=\'M200 135c-20 0-30 10-30 10h60s-10-10-30-10z\' fill=\'%23FAF2EB\' opacity=\'0.6\'/%3E%3Ctext x=\'200\' y=\'250\' fill=\'%238C4F2B\' font-family=\'sans-serif\' font-size=\'16\' font-weight=\'bold\' text-anchor=\'middle\'%3ESunken Baking Fail%3C/text%3E%3C/svg%3E',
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
    photo: 'data:image/svg+xml;utf8,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 400 300\' fill=\'none\'%3E%3Crect width=\'400\' height=\'300\' rx=\'16\' fill=\'%23FAF2EB\'/%3E%3Cpath d=\'M120 70l160 160M280 230c-20 20-50 0-70-20s-20-40 0-60 40-10 60 10\' stroke=\'%233F7A5C\' stroke-width=\'4\' stroke-linecap=\'round\' fill=\'none\'/%3E%3Cpath d=\'M120 70c5-5 10 5 10 5\' stroke=\'%238C4F2B\' stroke-width=\'2\' fill=\'none\'/%3E%3Ctext x=\'200\' y=\'250\' fill=\'%232B1F1A\' font-family=\'sans-serif\' font-size=\'16\' font-weight=\'bold\' text-anchor=\'middle\'%3ETangled Sewing Fail%3C/text%3E%3C/svg%3E',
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
  const [dynamicQuestions, setDynamicQuestions] = useState<DynamicQuestion[]>([]);
  const [aiVisualNotes, setAiVisualNotes] = useState('');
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

  const saveDiagnosis = (diagnosisData?: DiagnosisEntry['diagnosis']) => {
    const diagToSave = diagnosisData || currentDiagnosis;
    if (!currentPhoto || !diagToSave) {
      console.warn('[Fix It AI] Cannot save diagnosis: photo or diagnosis data missing.');
      return;
    }

    const entry: DiagnosisEntry = {
      id: Date.now().toString(),
      photo: currentPhoto,
      category: currentCategory || 'baking',
      contextAnswers: currentAnswers || {},
      diagnosis: diagToSave,
      timestamp: Date.now(),
    };

    const newHistory = [entry, ...history];
    setHistory(newHistory);
    localStorage.setItem('fixit_history', JSON.stringify(newHistory));
  };

  const deleteDiagnosis = (id: string) => {
    const newHistory = history.filter((e) => e.id !== id);
    setHistory(newHistory);
    localStorage.setItem('fixit_history', JSON.stringify(newHistory));
  };

  const saveAdviceTip = (title: string, tip: string, category: string) => {
    if (!tip) return;
    if (savedAdvice.some((item) => item.tip === tip)) return;

    const newAdvice = [
      { id: Date.now().toString(), title, tip, category: category || 'baking' },
      ...savedAdvice
    ];
    setSavedAdvice(newAdvice);
    localStorage.setItem('fixit_advice', JSON.stringify(newAdvice));
  };

  const deleteAdviceTip = (id: string) => {
    const newAdvice = savedAdvice.filter((item) => item.id !== id);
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
    setDynamicQuestions([]);
    setAiVisualNotes('');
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
        dynamicQuestions,
        setDynamicQuestions,
        aiVisualNotes,
        setAiVisualNotes,
        currentDiagnosis,
        setCurrentDiagnosis,
        history,
        savedAdvice,
        feedbackLogs,
        saveDiagnosis,
        deleteDiagnosis,
        saveAdviceTip,
        deleteAdviceTip,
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
