export interface DiagnosisPayload {
  photo: string;
  category: string;
  contextAnswers: { [key: string]: string };
}

export interface DiagnosisResponse {
  issue: string;
  isRecognized?: boolean; // false if photo is unrelated to baking/sewing/gardening
  isSavable: boolean;
  successChance: number; // 0-100%
  cause: string;
  whereItWentWrong: string; // Visual breakdown of what & where it went wrong
  fix: string;
  prevention: string;
  restartAdvice?: string; // Guidance if project cannot be saved (start over / repurpose)
  relevantQuestions: string[]; // Questions AI asks user after photo analysis
  confidence: number;
  steps: string[];
  alternates: string[];
  videoTitle: string;
  videoUrl: string;
  videoTimestamp?: string; // e.g., "01:45"
}

export interface ChatPayload {
  category: string;
  issue: string;
  cause: string;
  fix: string;
  question: string;
}

const API_KEYS = [
  process.env.GEMINI_API_KEY_PRIMARY,
  process.env.GEMINI_API_KEY_SECONDARY,
  process.env.GEMINI_API_KEY_TERTIARY,
].filter(Boolean) as string[];

const MODELS = [
  process.env.GEMINI_MODEL || 'gemini-flash-latest',
  'gemini-flash-latest',
  'gemini-2.0-flash',
  'gemini-1.5-flash',
];

function extractBase64Data(dataUrl: string): { mimeType: string; data: string } {
  if (!dataUrl) return { mimeType: 'image/jpeg', data: '' };
  if (dataUrl.startsWith('data:')) {
    const matches = dataUrl.match(/^data:([^;]+);base64,([\s\S]+)$/);
    if (matches && matches.length === 3) {
      return { mimeType: matches[1], data: matches[2].replace(/\s+/g, '') };
    }
  }
  return { mimeType: 'image/jpeg', data: dataUrl.replace(/\s+/g, '') };
}

export async function generateDiagnosisWithGemini(
  payload: DiagnosisPayload
): Promise<DiagnosisResponse | null> {
  if (API_KEYS.length === 0) {
    console.warn('[Gemini AI] No API key configured. Using fallback data.');
    return null;
  }

  const { photo, category, contextAnswers = {} } = payload;
  const imageData = extractBase64Data(photo);

  const userNotes = contextAnswers['User Written Notes / Explanation'] || contextAnswers['Additional Notes'] || '';
  const qnaAnswers = Object.entries(contextAnswers)
    .filter(([q]) => !q.includes('Notes') && !q.includes('Explanation'))
    .map(([q, a]) => `- ${q}: ${a}`)
    .join('\n');

  const prompt = `You are Fix It AI, an advanced real-time Multimodal Vision Master Artisan specializing in ${category.toUpperCase()} (baking, sewing, gardening).

Analyze this image in real time along with the user's context inputs and personal progress notes:
CATEGORY: ${category}

1. USER'S ANSWERS TO IMAGE QUESTIONS:
${qnaAnswers || 'None provided'}

2. USER'S PERSONAL WRITTEN / SPOKEN PROGRESS NOTES & WORDS:
"${userNotes || 'None provided'}"

CRITICAL MANDATE:
1. CATEGORY RELEVANCY CHECK: Inspect whether this photo actually depicts a BAKING, SEWING, or GARDENING project/failure. If the photo shows something completely unrelated (e.g., a car, pet, selfie, laptop, furniture, or random non-craft object), you MUST set "isRecognized": false, "issue": "Unrecognized Image", "cause": "This photo does not appear to be a baking, sewing, or gardening project. Please upload a clear photo of your project failure."
2. You MUST pay SPECIAL ATTENTION to the user's personal written/spoken progress notes ("${userNotes}"). Incorporate their exact words, ingredients tried, steps already taken, or climate/equipment details directly into your diagnosis, root cause explanation, and step-by-step resolution.

Fulfill these diagnostic requirements:
1. REAL-TIME RELEVANCY & ANALYSIS: Verify image relevancy ("isRecognized": true/false). Examine visual anomalies (surface textures, structural collapse, thread tension, discoloration, leaf nodes) combined directly with the user's personal progress notes and answers.
2. SAVABILITY & CHANCES OF SUCCESS: Judge if the project is savable (true/false) and calculate exact percentage chance of success (0-100%).
3. ANATOMY OF FAILURE: Explain step-by-step what and where it went wrong on the item, directly referencing the user's written/spoken words and input.
4. RELEVANT FOLLOW-UP QUESTIONS: Provide 2-3 specific questions you ask after photo analysis to clarify recovery details.
5. TIMESTAMPED VIDEO LINK: Suggest a YouTube video title, search URL, and precise timestamp (e.g., "01:45" or "02:30") pointing directly to the problem segment.
6. RESTART & REPURPOSE GUIDANCE: If project CANNOT be saved (isSavable = false), give creative ideas to repurpose materials (e.g. cake pops, thread scraps, fresh potting) + how to prevent mistakes next time.

Return ONLY valid JSON matching this exact structure:
{
  "isRecognized": true,
  "issue": "Short Title of Failure (e.g., Sunken Cake Center, Bird's Nest Threads, Leggy Seedlings)",
  "isSavable": true,
  "successChance": 85,
  "cause": "Precise, 1-2 sentence technical root cause explanation.",
  "whereItWentWrong": "Step-by-step breakdown of what and where it went wrong on the project (e.g. Center batter collapsed at 20 min mark due to premature oven door opening while edges set prematurely).",
  "fix": "Actionable primary fix recommendation to solve or rescue the project.",
  "prevention": "Pro prevention tip to avoid this mistake next time.",
  "restartAdvice": "If project cannot be saved, creative ideas to start over or repurpose ingredients/materials.",
  "relevantQuestions": [
    "Did you open the oven door during the first 20 minutes of baking?",
    "Was your baking powder fresher than 6 months?"
  ],
  "confidence": 94,
  "steps": [
    "Step 1: First clear recovery action",
    "Step 2: Second recovery action",
    "Step 3: Third recovery action",
    "Step 4: Final verification action"
  ],
  "alternates": [
    "Alternative possible cause 1",
    "Alternative possible cause 2"
  ],
  "videoTitle": "Relevant YouTube Tutorial Title",
  "videoUrl": "https://www.youtube.com/results?search_query=...",
  "videoTimestamp": "01:45"
}`;

  for (let keyIdx = 0; keyIdx < API_KEYS.length; keyIdx++) {
    const apiKey = API_KEYS[keyIdx];

    for (let modelIdx = 0; modelIdx < MODELS.length; modelIdx++) {
      const model = MODELS[modelIdx];

      try {
        console.log(`[Gemini AI] Requesting ${model} with Key #${keyIdx + 1}...`);

        const requestBody = {
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inline_data: {
                    mime_type: imageData.mimeType,
                    data: imageData.data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            response_mime_type: 'application/json',
            temperature: 0.2,
          },
        };

        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(requestBody),
          }
        );

        if (response.ok) {
          const json = await response.json();
          const candidateText =
            json.candidates?.[0]?.content?.parts?.[0]?.text;

          if (candidateText) {
            const parsed: DiagnosisResponse = JSON.parse(candidateText);

            // Ensure YouTube link & timestamp are 100% relevant and functional
            if (!parsed.videoUrl || !parsed.videoUrl.startsWith('http') || parsed.videoUrl.includes('example')) {
              const query = `how to fix ${parsed.issue} ${category} tutorial`;
              parsed.videoUrl = `https://www.youtube.com/results?search_query=${encodeURIComponent(query)}`;
            }
            if (!parsed.videoTitle) {
              parsed.videoTitle = `How to Fix ${parsed.issue} (${category.charAt(0).toUpperCase() + category.slice(1)} Tutorial)`;
            }
            if (!parsed.videoTimestamp) {
              parsed.videoTimestamp = "01:30";
            }
            if (parsed.isSavable === undefined) {
              parsed.isSavable = true;
            }
            if (parsed.successChance === undefined) {
              parsed.successChance = 85;
            }

            console.log(`[Gemini AI] Success using ${model} with Key #${keyIdx + 1}`);
            return parsed;
          }
        }
      } catch (error) {
        console.error(`[Gemini AI] Error with ${model} (Key #${keyIdx + 1}):`, error);
      }
    }
  }

  return null;
}

export async function generateFollowUpAnswer(
  payload: ChatPayload
): Promise<string | null> {
  if (API_KEYS.length === 0) return null;

  const prompt = `You are Fix It AI, an expert home hobby assistant.
DIAGNOSIS CONTEXT:
Category: ${payload.category}
Issue: ${payload.issue}
Root Cause: ${payload.cause}
Recommended Fix: ${payload.fix}

USER FOLLOW-UP QUESTION:
"${payload.question}"

Provide a concise, helpful, and encouraging 2-3 sentence answer directly addressing the user's follow-up question. Be practical and friendly.`;

  for (let keyIdx = 0; keyIdx < API_KEYS.length; keyIdx++) {
    const apiKey = API_KEYS[keyIdx];
    for (let modelIdx = 0; modelIdx < MODELS.length; modelIdx++) {
      const model = MODELS[modelIdx];

      try {
        const response = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ parts: [{ text: prompt }] }],
              generationConfig: { temperature: 0.4 },
            }),
          }
        );

        if (response.ok) {
          const json = await response.json();
          const candidateText = json.candidates?.[0]?.content?.parts?.[0]?.text;
          if (candidateText) return candidateText.trim();
        }
      } catch (err) {
        console.error(`[Gemini Chat Error] ${model}:`, err);
      }
    }
  }

  return null;
}
