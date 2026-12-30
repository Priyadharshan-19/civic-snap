import { NextResponse } from 'next/server';
import { analyzeStreetIssue, getFallbackAnalysis } from '@/lib/gemini';
import type { Language } from '@/types';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { imageBase64, mimeType = 'image/jpeg', language = 'en', address = 'Coimbatore, Tamil Nadu' } = body;

    if (!imageBase64) {
      return NextResponse.json(
        { error: 'Image is required for analysis.' },
        { status: 400 }
      );
    }

    // Strip data URL prefix if present (e.g., data:image/jpeg;base64,...)
    const base64Data = String(imageBase64).includes(',')
      ? String(imageBase64).split(',')[1]
      : String(imageBase64);

    const result = await analyzeStreetIssue(
      base64Data,
      mimeType,
      language as Language,
      address
    );

    return NextResponse.json(result);
  } catch (err) {
    console.error('Analyze API error:', err);
    return NextResponse.json(
      getFallbackAnalysis('en', 'Coimbatore, Tamil Nadu'),
      { status: 200 }
    );
  }
}