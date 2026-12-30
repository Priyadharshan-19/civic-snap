import { GoogleGenAI } from '@google/genai';
import type { IssueCategory, Language, Severity } from '@/types';

export interface AnalyzeResult {
  title: string;
  category: IssueCategory;
  severity: Severity;
  description: string;
  complaint_draft: string;
}

const VALID_CATEGORIES: IssueCategory[] = [
  'Pothole',
  'Broken Streetlight',
  'Overflowing Garbage',
  'Open Drain',
  'Water Leak',
  'Fallen Wire',
  'Other',
];

export function getFallbackAnalysis(language: Language, address: string): AnalyzeResult {
  if (language === 'ta') {
    return {
      title: 'சாலையில் குழி கண்டறியப்பட்டுள்ளது',
      category: 'Pothole',
      severity: 'urgent',
      description: 'பொதுமக்கள் மற்றும் வாகன ஓட்டிகளுக்கு ஆபத்தான நிலையில் சாலை சேதமடைந்துள்ளது.',
      complaint_draft: `மதிப்பிற்குரிய வார்டு அதிகாரி அவர்களுக்கு,\n\n${address} பகுதியில் உள்ள இந்தத் தெருப் பிரச்சினையை உடனடியாகப் பார்வையிட்டுச் சரிசெய்யுமாறு பணிவுடன் கேட்டுக்கொள்கிறோம். இது தினசரி பயணிகளுக்குப் பெரும் சிரமத்தை ஏற்படுத்துகிறது.\n\nநன்றி,\nபொறுப்புள்ள குடிமகன்`,
    };
  }

  return {
    title: 'Road hazard detected on street',
    category: 'Pothole',
    severity: 'urgent',
    description: 'Visible street issue creating a safety and commute hazard for residents.',
    complaint_draft: `Respected Ward Officer,\n\nI am writing to report a civic issue located at ${address}. This problem poses a safety and convenience hazard to daily commuters and local residents. Kindly inspect the spot and arrange prompt repair.\n\nThank you,\nConcerned Citizen`,
  };
}

export async function analyzeStreetIssue(
  imageBase64: string,
  mimeType: string,
  language: Language,
  address: string
): Promise<AnalyzeResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.includes('your_gemini_api_key')) {
    return getFallbackAnalysis(language, address);
  }

  const ai = new GoogleGenAI({ apiKey });
  const langInstruction =
    language === 'ta'
      ? 'Write the title, description, and complaint_draft in clear, polite Tamil.'
      : 'Write the title, description, and complaint_draft in clear, concise, formal English.';

  const prompt = `
You are an AI assistant for "Civic Snap", a street issue reporting app in Coimbatore, India.
Analyze this street photo and return ONLY valid JSON (no markdown code fences) with these exact keys:
- "title": short crisp headline (max 7 words)
- "category": strictly one of ["Pothole", "Broken Streetlight", "Overflowing Garbage", "Open Drain", "Water Leak", "Fallen Wire", "Other"]
- "severity": strictly "urgent" (if dangerous like open drain, fallen wire, deep pothole) or "attention" (garbage, streetlight, minor leak)
- "description": 1 short sentence describing the issue
- "complaint_draft": a polite, formal, ready-to-send complaint email body addressed to the Ward Officer referencing location "${address}".

${langInstruction}
`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: [
      {
        role: 'user',
        parts: [
          { inlineData: { data: imageBase64, mimeType } },
          { text: prompt },
        ],
      },
    ],
  });

  const rawText = (response.text || '').trim();
  const cleaned = rawText.replace(/^```json\s*/i, '').replace(/```\s*$/i, '').trim();
  const parsed = JSON.parse(cleaned);

  const category = VALID_CATEGORIES.includes(parsed.category)
    ? parsed.category
    : 'Other';
  const severity: Severity =
    parsed.severity === 'urgent' ? 'urgent' : 'attention';

  return {
    title: String(parsed.title || 'Street issue reported'),
    category,
    severity,
    description: String(parsed.description || 'Reported via Civic Snap.'),
    complaint_draft: String(
      parsed.complaint_draft || getFallbackAnalysis(language, address).complaint_draft
    ),
  };
}