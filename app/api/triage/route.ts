import { NextRequest, NextResponse } from 'next/server';
import { ThinkingLevel, Type } from '@google/genai';
import {
  extractGeminiErrorMessage,
  generateContentWithFallback,
  getGeminiClient,
  STAGE1_MODELS,
} from '@/lib/gemini';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const sender = typeof body?.sender === 'string' ? body.sender.trim() : '';
    const text = typeof body?.text === 'string' ? body.text.trim() : '';

    if (!text) {
      return NextResponse.json(
        { error: 'Message text is required for Stage 1 triage.' },
        { status: 400 }
      );
    }

    const firstLine = text.split('\n')[0].slice(0, 260);
    const ai = getGeminiClient();

    // Use gemini-3.5-flash-lite primary with fallback to gemini-3.1-flash-lite
    const { response, modelUsed } = await generateContentWithFallback(
      ai,
      {
        contents: `Perform fast Stage 1 SMS headline triage for an Indian mobile user.\nSender ID: ${sender || 'Unknown'}\nFirst line / Message snippet: ${firstLine}\nFull preview: ${text.slice(0, 500)}`,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
          systemInstruction:
            'You are Mrakshak Stage 1 Headline Triage. Instantly classify incoming SMS messages into Safe, Caution, or High Risk based on Sender ID patterns (e.g., official DLT bank headers vs personal mobile numbers, suspicious URLs like .xyz/.top/raw IPs, APK sideloads, fake KYC urgency, UPI PIN for receiving money, electricity disconnection threats). Keep headlineReason concise (max 10 words). Never output "Scam Detected"; use plain descriptive reasons.',
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskTag: {
                type: Type.STRING,
                description: 'Must be exactly one of: Safe, Caution, High Risk',
              },
              riskScore: {
                type: Type.INTEGER,
                description: 'Risk confidence score from 0 (safest) to 100 (highest risk)',
              },
              headlineReason: {
                type: Type.STRING,
                description: 'Short 6 to 10 word explanation of the triage tag',
              },
            },
            required: ['riskTag', 'riskScore', 'headlineReason'],
          },
        },
      },
      STAGE1_MODELS
    );

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw) as {
      riskTag?: string;
      riskScore?: number;
      headlineReason?: string;
    };

    const normalizedTag =
      parsed.riskTag === 'Safe' ||
      parsed.riskTag === 'Caution' ||
      parsed.riskTag === 'High Risk'
        ? parsed.riskTag
        : (parsed.riskScore ?? 50) >= 75
          ? 'High Risk'
          : (parsed.riskScore ?? 50) >= 35
            ? 'Caution'
            : 'Safe';

    const riskScore = Math.max(
      1,
      Math.min(99, Math.round(Number(parsed.riskScore ?? 50)))
    );

    return NextResponse.json({
      riskLevel: normalizedTag,
      riskScore,
      category: normalizedTag === 'Safe' ? 'safe' : 'flagged',
      headlineReason:
        parsed.headlineReason || 'Automated Stage 1 headline check complete',
      modelUsed,
    });
  } catch (err) {
    const { status, message } = extractGeminiErrorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
