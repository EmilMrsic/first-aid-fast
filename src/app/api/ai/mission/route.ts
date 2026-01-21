import { streamText } from 'ai';
import { models, systemPrompts } from '@/lib/ai/config';
import { z } from 'zod';

const missionSchema = z.object({
  activity: z.string(),
  duration: z.enum(['day', 'weekend', 'week_plus']),
  party_size: z.number().min(1),
  custom_description: z.string().optional(),
  inventory: z.array(z.object({
    name: z.string(),
    quantity: z.number(),
    category: z.string(),
  })),
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { activity, duration, party_size, custom_description, inventory } = missionSchema.parse(body);

    const inventoryList = inventory
      .map((item) => `- ${item.name}: ${item.quantity}`)
      .join('\n');

    const result = streamText({
      model: models.mission,
      system: systemPrompts.mission,
      prompt: `Analyze mission readiness for this activity:

ACTIVITY: ${activity}
${custom_description ? `DETAILS: ${custom_description}` : ''}
DURATION: ${duration}
PARTY SIZE: ${party_size} people

CURRENT KIT INVENTORY:
${inventoryList || 'Empty kit'}

Provide a mission readiness assessment as JSON:

{
  "score": 0-100,
  "ready_items": ["List of items user has that are good for this activity"],
  "missing_items": [
    {
      "name": "Item name",
      "priority": "required" | "recommended" | "optional",
      "reason": "Why this is needed for the activity",
      "estimated_price": approximate USD cost
    }
  ],
  "warnings": ["Activity-specific warnings"],
  "pro_tips": ["Helpful tips for this activity"],
  "estimated_cost": total USD to fill gaps
}

Focus on practical, activity-specific recommendations. Consider:
- Distance from medical help
- Common injuries for this activity
- Environmental factors
- Group size needs (multiply consumables)`,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Mission API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to analyze mission readiness' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
