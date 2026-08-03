import { NextResponse } from 'next/server';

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

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { photo, category } = body;

    if (!photo) {
      return NextResponse.json({ error: 'Photo is required' }, { status: 400 });
    }

    const cat = category || 'baking';
    const imageData = extractBase64Data(photo);

    const prompt = `You are Fix It AI, a Multimodal Vision Diagnostic Expert.
Analyze this photo in real time for a ${cat.toUpperCase()} project failure (Baking, Sewing, Gardening).

Perform Stage 1 Initial Photo Inspection:
1. RELEVANCY CHECK: Determine if this photo actually depicts a BAKING, SEWING, or GARDENING project/failure. If it shows something unrelated (e.g., car, pet, selfie, laptop, random object), set "isRecognized": false and "unrecognizedReason": "This photo does not appear to be a baking, sewing, or gardening project. Please upload a clear photo of your project failure."
2. VISUAL OBSERVATION: Provide a concise 1-sentence visual observation note describing what visual anomaly is detected in the image.
3. CONTEXT QUESTIONS: If "isRecognized": true, generate 3 custom, image-specific context questions with 3-4 selectable option pills each to clarify exact recipe/tool parameters (e.g. oven temperature, door opening, thread foot position, sunlight distance).

Return ONLY valid JSON matching this exact structure:
{
  "isRecognized": true,
  "unrecognizedReason": "",
  "visualNotes": "Detected sunken center crust with un-browned perimeter on cake batter.",
  "questions": [
    {
      "id": "q1",
      "question": "Question 1 tailored to this specific failure?",
      "options": ["Option A", "Option B", "Option C", "Option D"]
    },
    {
      "id": "q2",
      "question": "Question 2 tailored to this specific failure?",
      "options": ["Option A", "Option B", "Option C"]
    },
    {
      "id": "q3",
      "question": "Question 3 tailored to this specific failure?",
      "options": ["Option A", "Option B", "Option C"]
    }
  ]
}`;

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
              }),
            }
          );

          if (response.ok) {
            const json = await response.json();
            const candidateText = json.candidates?.[0]?.content?.parts?.[0]?.text;
            if (candidateText) {
              const parsed = JSON.parse(candidateText);
              return NextResponse.json({ success: true, data: parsed, source: 'ai' });
            }
          }
        } catch (err) {
          console.error(`[analyze-image error] ${model}:`, err);
        }
      }
    }

    // Fallback static questions if API keys offline
    const fallbackQuestions: { [key: string]: any } = {
      baking: {
        visualNotes: "Visual anomaly detected: uneven rise and texture variation.",
        questions: [
          { id: 'q1', question: "What oven temperature did you bake at?", options: ["Low (<325°F)", "Standard (350°F)", "High (>375°F)", "Convection Fan"] },
          { id: 'q2', question: "Did you open the oven door while baking?", options: ["Yes, in first 15 mins", "Yes, halfway through", "No, kept closed"] },
          { id: 'q3', question: "What was the leavening agent used?", options: ["Baking Powder", "Baking Soda", "Yeast", "None"] }
        ]
      },
      sewing: {
        visualNotes: "Visual anomaly detected: thread loop nesting and stitch tension variance.",
        questions: [
          { id: 'q1', question: "Was presser foot raised while threading?", options: ["Yes, raised up", "No, kept down", "Not sure"] },
          { id: 'q2', question: "What fabric type were you sewing?", options: ["Woven Cotton", "Knit / Stretch", "Denim / Canvas", "Silk / Delicate"] },
          { id: 'q3', question: "What went wrong with the stitch?", options: ["Tangled threads", "Puckered seams", "Skipped stitches", "Broken needle"] }
        ]
      },
      gardening: {
        visualNotes: "Visual anomaly detected: leaf node stretching and color variance.",
        questions: [
          { id: 'q1', question: "What type of plant is this?", options: ["Tomato / Vegetable", "Houseplant", "Succulent", "Flower"] },
          { id: 'q2', question: "How much direct light does it receive?", options: ["Full Direct Sunlight", "Indirect Light", "Shade / Low Light"] },
          { id: 'q3', question: "What is your watering frequency?", options: ["Daily", "2-3 times/week", "Once a week", "Overwatered"] }
        ]
      }
    };

    return NextResponse.json({
      success: true,
      source: 'fallback',
      data: fallbackQuestions[cat] || fallbackQuestions.baking
    });
  } catch (error) {
    console.error('[API /api/analyze-image Error]:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
