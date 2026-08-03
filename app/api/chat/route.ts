import { NextResponse } from 'next/server';
import { generateFollowUpAnswer, ChatPayload } from '@/lib/gemini';

export async function POST(request: Request) {
  try {
    const body: ChatPayload = await request.json();

    if (!body || !body.question) {
      return NextResponse.json(
        { error: 'Question is required' },
        { status: 400 }
      );
    }

    const answer = await generateFollowUpAnswer(body);

    if (answer) {
      return NextResponse.json({ success: true, answer });
    }

    return NextResponse.json({
      success: true,
      answer: "I recommend checking your oven temperature calibration, thread tension dial, or sunlight distance. If you'd like to try again, feel free to rescan!"
    });
  } catch (error) {
    console.error('[API /api/chat Error]:', error);
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    );
  }
}
