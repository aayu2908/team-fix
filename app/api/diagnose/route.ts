import { NextResponse } from 'next/server';
import { generateDiagnosisWithGemini, DiagnosisPayload } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body: DiagnosisPayload = await request.json();

    if (!body || !body.photo) {
      return NextResponse.json(
        { error: 'Photo is required for AI diagnosis' },
        { status: 400 }
      );
    }

    const aiResponse = await generateDiagnosisWithGemini(body);

    if (aiResponse) {
      return NextResponse.json({ success: true, diagnosis: aiResponse, source: 'ai' });
    }

    // Return fallback notification so frontend can gracefully render fallback data
    return NextResponse.json({
      success: false,
      source: 'fallback',
      message: 'AI API unavailable or rate limited. Using offline fallback.'
    });
  } catch (error) {
    console.error('[API /api/diagnose Error]:', error);
    return NextResponse.json(
      { success: false, source: 'fallback', error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
