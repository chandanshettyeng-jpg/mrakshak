import { NextRequest, NextResponse } from 'next/server';
import { ThinkingLevel, Type } from '@google/genai';
import {
  extractGeminiErrorMessage,
  generateContentWithFallback,
  getGeminiClient,
  STAGE2_MODELS,
} from '@/lib/gemini';
import type { LanguageCode } from '@/lib/types';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const text = typeof body?.text === 'string' ? body.text.trim() : '';
    const sender = typeof body?.sender === 'string' ? body.sender.trim() : '';
    const attachmentName =
      typeof body?.attachmentName === 'string' ? body.attachmentName.trim() : '';
    const imageBase64 =
      typeof body?.imageBase64 === 'string' ? body.imageBase64.trim() : '';
    const imageMimeType =
      typeof body?.imageMimeType === 'string' && body.imageMimeType.startsWith('image/')
        ? body.imageMimeType
        : 'image/png';
    const scanType = typeof body?.scanType === 'string' ? body.scanType : 'text';
    const language: LanguageCode =
      body?.language === 'Kannada' || body?.language === 'Hindi'
        ? body.language
        : 'English';

    if (!text && !imageBase64) {
      return NextResponse.json(
        { error: 'Provide suspicious text, link, number, or an image to analyze.' },
        { status: 400 }
      );
    }

    const ai = getGeminiClient();

    const languageInstruction =
      language === 'Kannada'
        ? 'Write categorySubtitle, summary, redFlags, safeNextSteps, and helplineNote in natural, clear Kannada (ಕನ್ನಡ script). Keep headlineTitle as "High Risk Indicators Detected" (or localized Kannada equivalent) without ever saying "Scam Detected".'
        : language === 'Hindi'
          ? 'Write categorySubtitle, summary, redFlags, safeNextSteps, and helplineNote in natural, clear Hindi (देवनागरी script). Keep headlineTitle accurate without ever saying "Scam Detected".'
          : 'Write all explanations in plain, reassuring English.';

    const promptText = `Analyze this digital communication for an Indian consumer safety awareness report.
Scan context: ${scanType}
Sender / Caller: ${sender || 'Not specified'}
Attachment name: ${attachmentName || 'None'}
Message / URL / Phone content: ${text || '(See attached screenshot/QR image)'}

${languageInstruction}`;

    const contents = imageBase64
      ? {
          parts: [
            {
              inlineData: {
                mimeType: imageMimeType,
                data: imageBase64,
              },
            },
            { text: promptText },
          ],
        }
      : promptText;

    // Use gemini-3.8-flash primary with fallback to gemini-3.5-flash-lite and gemini-3.1-flash-lite
    const { response, modelUsed } = await generateContentWithFallback(
      ai,
      {
        contents,
        config: {
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
          systemInstruction: `You are Mrakshak Stage 2 Deep Awareness Analyst. Provide fast, forensic consumer awareness insights for Indian SMS, WhatsApp chats, UPI requests, QR codes, phone numbers, and URLs.
CRITICAL RULES:
1. NEVER use the phrase "Scam Detected". For High Risk or Caution items, set headlineTitle to "High Risk Indicators Detected" (or "Caution Indicators Detected" for mild caution, or "No Immediate Risk Indicators" for Safe).
2. Identify exact scam indicators / red flags (forged stamps, personal UPI VPAs like @axl/@ybl on utility bills, UPI PIN requested to receive money, APK sideloading, raw IPs, lookalike .xyz/.top domains, artificial urgency).
3. If Safe, explain clearly why it appears genuine while reminding users never to share OTP/PINs.
4. Provide practical Safe Next Steps and an appropriate official Indian helpline (e.g., 1930 for National Cyber Crime, 19122 for Electricity, 1800-11-2211 for SBI, 1800-202-6161 for HDFC, or 1930 default).
5. Keep summary 1-2 crisp sentences, 2-3 concise redFlags, and 2-3 concise safeNextSteps. Speed and clarity are essential.`,
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              riskLevel: {
                type: Type.STRING,
                description: 'Must be one of: Safe, Caution, High Risk',
              },
              riskScore: {
                type: Type.INTEGER,
                description: 'Integer 0 to 100',
              },
              headlineTitle: {
                type: Type.STRING,
                description:
                  'Must NEVER be "Scam Detected". Use "High Risk Indicators Detected", "Caution Indicators Detected", or "No Immediate Risk Indicators".',
              },
              categorySubtitle: {
                type: Type.STRING,
                description: 'Short 2 to 5 word category title, e.g. Electricity Disconnection Alert',
              },
              summary: {
                type: Type.STRING,
                description: 'Plain-language 1-2 sentence explanation of the finding.',
              },
              attachmentLabel: {
                type: Type.STRING,
                description: 'Short label if attachment or image was provided, e.g. Fake Attachment or Uploaded Screenshot',
              },
              highlightedUpiOrLink: {
                type: Type.STRING,
                description: 'Specific suspicious UPI handle, URL, or phone number found, if any.',
              },
              redFlags: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 specific indicators or verification checks.',
              },
              safeNextSteps: {
                type: Type.ARRAY,
                items: { type: Type.STRING },
                description: '2 to 4 actionable protective next steps for the user.',
              },
              helplineName: {
                type: Type.STRING,
                description: 'Relevant official helpline name',
              },
              helplineNumber: {
                type: Type.STRING,
                description: 'Digits only helpline number e.g. 1930 or 19122',
              },
              helplineNote: {
                type: Type.STRING,
                description: 'Short note e.g. Call 1930 (Toll Free) to verify or report',
              },
            },
            required: [
              'riskLevel',
              'riskScore',
              'headlineTitle',
              'categorySubtitle',
              'summary',
              'redFlags',
              'safeNextSteps',
              'helplineName',
              'helplineNumber',
              'helplineNote',
            ],
          },
        },
      },
      STAGE2_MODELS
    );

    const raw = (response.text ?? '{}').trim();
    const parsed = JSON.parse(raw);

    const riskLevel =
      parsed.riskLevel === 'Safe' ||
      parsed.riskLevel === 'Caution' ||
      parsed.riskLevel === 'High Risk'
        ? parsed.riskLevel
        : 'Caution';

    const riskScore = Math.max(
      1,
      Math.min(99, Math.round(Number(parsed.riskScore ?? 50)))
    );

    const safeHeadline =
      typeof parsed.headlineTitle === 'string' &&
      !parsed.headlineTitle.toLowerCase().includes('scam detected')
        ? parsed.headlineTitle
        : riskLevel === 'Safe'
          ? 'No Immediate Risk Indicators'
          : 'High Risk Indicators Detected';

    const report = {
      id: `rep-${Date.now()}`,
      riskLevel,
      riskScore,
      headlineTitle: safeHeadline,
      categorySubtitle: parsed.categorySubtitle || 'Digital Threat Awareness',
      summary: parsed.summary || 'Analysis completed.',
      attachmentName:
        attachmentName || (imageBase64 ? 'Uploaded_Screenshot.png' : undefined),
      attachmentLabel:
        attachmentName || imageBase64
          ? parsed.attachmentLabel || 'Analyzed Media'
          : undefined,
      highlightedUpiOrLink: parsed.highlightedUpiOrLink || undefined,
      redFlags: Array.isArray(parsed.redFlags) ? parsed.redFlags.slice(0, 4) : [],
      safeNextSteps: Array.isArray(parsed.safeNextSteps)
        ? parsed.safeNextSteps.slice(0, 4)
        : [],
      officialHelpline: {
        name: parsed.helplineName || 'Official Helpline',
        number: parsed.helplineNumber || '1930',
        note: parsed.helplineNote || 'Call 1930 (Toll Free) to report or verify',
      },
      sourceText: text || 'Uploaded screenshot / QR image',
      sourceSender: sender || undefined,
      analyzedAt: 'Just now',
      modelUsed,
    };

    return NextResponse.json({ report });
  } catch (err) {
    const { status, message } = extractGeminiErrorMessage(err);
    return NextResponse.json({ error: message }, { status });
  }
}
