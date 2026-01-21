import { streamText } from 'ai';
import { models, systemPrompts } from '@/lib/ai/config';
import { z } from 'zod';

const guidanceSchema = z.object({
  triage: z.object({
    severity: z.enum(['low', 'moderate', 'high', 'emergency']),
    body_part: z.string(),
    injury_type: z.string(),
    patient_type: z.enum(['adult', 'child', 'infant', 'unknown']),
    keywords: z.array(z.string()),
    requires_911: z.boolean(),
    summary: z.string(),
  }),
  inventory: z.array(z.object({
    name: z.string(),
    quantity: z.number(),
    category: z.string(),
  })),
});

function buildPrompt(triage: z.infer<typeof guidanceSchema>['triage'], inventoryList: string) {
  return `Provide first aid guidance for this situation:

TRIAGE RESULT:
- Severity: ${triage.severity}
- Body Part: ${triage.body_part}
- Injury Type: ${triage.injury_type}
- Patient: ${triage.patient_type}
- Summary: ${triage.summary}
${triage.requires_911 ? '\n⚠️ 911 HAS BEEN RECOMMENDED - Provide guidance while waiting for help' : ''}

AVAILABLE SUPPLIES:
${inventoryList || 'No inventory provided - assume basic supplies'}

Respond with a JSON object containing:
{
  "injury_summary": "Brief description of what we're treating",
  "severity": "${triage.severity}",
  "steps": [
    {
      "step_number": 1,
      "instruction": "Clear instruction for this step",
      "required_items": [
        {
          "name": "Item name",
          "quantity": 1,
          "in_stock": true/false based on inventory,
          "current_quantity": number from inventory or 0,
          "alternative": "Alternative if not in stock, or null"
        }
      ],
      "warning": "Any safety warning or null",
      "tip": "Helpful tip or null"
    }
  ],
  "video_suggestions": [
    {
      "title": "Suggested search term for YouTube",
      "url": "",
      "thumbnail": "",
      "duration": "",
      "channel": "Recommended channel like Red Cross",
      "relevance_score": 0.9
    }
  ],
  "warnings": ["Important warnings about this injury"],
  "when_to_call_911": ["Symptoms that require emergency services"]
}`;
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { triage, inventory } = guidanceSchema.parse(body);

    const inventoryList = inventory
      .map((item) => `- ${item.name}: ${item.quantity} available`)
      .join('\n');

    const prompt = buildPrompt(triage, inventoryList);

    // Try fast model first (GPT-4o-mini)
    try {
      console.log('Guidance API: Trying fast model (gpt-4o-mini)...');
      const result = streamText({
        model: models.guidanceFast,
        system: systemPrompts.guidance,
        prompt,
      });

      return result.toTextStreamResponse();
    } catch (fastError) {
      // Fast model failed, fall back to GPT-4o
      console.warn('Guidance API: Fast model failed, falling back to gpt-4o:', fastError);
      
      const result = streamText({
        model: models.guidanceFallback,
        system: systemPrompts.guidance,
        prompt,
      });

      return result.toTextStreamResponse();
    }
  } catch (error) {
    console.error('Guidance API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to generate guidance' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
