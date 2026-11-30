import { NextRequest, NextResponse } from 'next/server';
import { ThinkingLevel, Type } from '@google/genai';
import {
  extractGeminiErrorMessage,
  generateContentWithFallback,
  getGeminiClient,
  STAGE2_MODELS,
} from '@/lib/gemini';
import type { LanguageCode, ThreatReport } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const report = body?.report as ThreatReport | undefined;
    const targetLanguage = body?.targetLanguage as LanguageCode | undefined;

    if (!report || !targetLanguage) {
      return NextResponse.json(
        { error: 'Report and targetLanguage are required.' },
        { status: 400 }
      );
    }

    if (targetLanguage === 'English') {
      return NextResponse.json({
        translated: {
          headlineTitle: report.headlineTitle,
          categorySubtitle: report.categorySubtitle,
          summary: report.summary,
          redFlags: report.redFlags,
          safeNextSteps: report.safeNextSteps,
          helplineNote: report.officialHelpline.note,
        },
      });
    }

    // Check if report already has this language cached
    if (report.translations?.[targetLanguage]) {
      return NextResponse.json({
        translated: report.translations[targetLanguage],
      });
    }

    const ai = getGeminiClient();

    const languageName =
      targetLanguage === 'Kannada'
        ? 'Kannada (ಕನ್ನಡ script)'
        : 'Hindi (हिन्दी देवनागरी script)';

    const { response, modelUsed } = await generateContentWithFallback(
      ai,
      {
        contents: `Translate this consumer cyber-awareness report accurately into natural, easy-to-read ${languageName} for everyday mobile users in India. Keep UPI handles, URLs, and helpline numbers intact in Latin characters/digits. Never translate into the phrase "Scam Detected"; preserve the meaning of "High Risk Indicators Detected".

Input JSON:
${JSON.stringify({
  headlineTitle: report.headlineTitle,
  categorySubtitle: report.categorySubtitle,
  summary: report.summary,
  redFlags: report.redFlags,
  safeNextSteps: report.safeNextSteps,
  helplineNote: report.officialHelpline.note,
})}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction:
            'You are a fast consumer safety translator for Mrakshak. Produce clear, empathetic, accurate translations in Kannada or Hindi while keeping phone numbers, UPI IDs, and URLs untouched.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              headlineTitle: { type: Type.STRING },
              categorySubtitle: { type: Type.STRING },
              summary: { type: Type.STRING },
              redFlags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              safeNextSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
              },
              helplineNote: { type: Type.STRING },
            },
            required: [
              'headlineTitle',
              'categorySubtitle',
              'summary',
              'redFlags',
              'safeNextSteps',
              'helplineNote',
            ],
          },
        },
      },
      STAGE2_MODELS
    );

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);

    return NextResponse.json({ translated: parsed, modelUsed });
  } catch (err) {
    const { status, message } = extractGeminiErrorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
