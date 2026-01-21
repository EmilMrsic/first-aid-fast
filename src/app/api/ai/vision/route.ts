import { generateText } from 'ai';
import { models, systemPrompts } from '@/lib/ai/config';

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const image = formData.get('image') as File;

    if (!image) {
      return new Response(
        JSON.stringify({ error: 'No image provided' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Convert image to base64
    const bytes = await image.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');
    const mimeType = image.type || 'image/jpeg';

    const result = await generateText({
      model: models.vision,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `${systemPrompts.vision}

Analyze this image of first aid supplies and return a JSON array of items found:

[
  {
    "name": "Item name",
    "quantity": estimated number,
    "condition": "sealed" | "opened" | "damaged" | "unknown",
    "category": "wound_care" | "bleeding_control" | "breathing" | "immobilization" | "medications" | "tools" | "protection" | "burn_care" | "other",
    "confidence": 0.0 to 1.0
  }
]

Only include items you can clearly identify. Be conservative with quantities if unclear.`,
            },
            {
              type: 'image',
              image: `data:${mimeType};base64,${base64}`,
            },
          ],
        },
      ],
    });

    // Parse the response to extract JSON
    let items = [];
    try {
      const jsonMatch = result.text.match(/\[[\s\S]*\]/);
      if (jsonMatch) {
        items = JSON.parse(jsonMatch[0]);
      }
    } catch (parseError) {
      console.error('Failed to parse vision response:', parseError);
    }

    return new Response(
      JSON.stringify({ items, raw: result.text }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    console.error('Vision API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to analyze image' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
