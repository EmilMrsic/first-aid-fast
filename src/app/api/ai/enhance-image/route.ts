import { generateText } from 'ai';
import { models } from '@/lib/ai/config';
import OpenAI from 'openai';

// Initialize OpenAI client for DALL-E
const openaiClient = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Target dimensions for product images
const TARGET_SIZE = 500;

/**
 * POST /api/ai/enhance-image
 * 
 * Accepts a user photo and transforms it into a professional product image.
 * 
 * Flow:
 * 1. Use GPT-4 Vision to identify the item in the photo
 * 2. Generate a product-style image using DALL-E 3
 * 3. Return the generated image as base64
 */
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

    // Convert image to base64 for GPT-4 Vision
    const bytes = await image.arrayBuffer();
    const base64 = Buffer.from(bytes).toString('base64');
    const mimeType = image.type || 'image/jpeg';

    // Step 1: Identify the item using GPT-4 Vision
    const identifyResult = await generateText({
      model: models.vision,
      messages: [
        {
          role: 'user',
          content: [
            {
              type: 'text',
              text: `Identify the main first aid or medical supply item in this image. 
              
Respond with ONLY a brief, specific description of the item (2-5 words), like:
- "adhesive bandages"
- "gauze roll"
- "medical scissors"
- "nitrile gloves"
- "tourniquet"
- "antiseptic wipes"

If you cannot identify a clear first aid item, respond with "unknown item".
Do not include any other text or explanation.`,
            },
            {
              type: 'image',
              image: `data:${mimeType};base64,${base64}`,
            },
          ],
        },
      ],
    });

    const itemName = identifyResult.text.trim().toLowerCase();
    
    if (itemName === 'unknown item' || itemName.length === 0) {
      return new Response(
        JSON.stringify({ 
          error: 'Could not identify the item in the image. Please take a clearer photo.',
          identified: false 
        }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Step 2: Generate product image using DALL-E 3
    const productPrompt = `Professional product photograph of ${itemName}, a first aid medical supply item. 
The item is centered on a soft gradient background transitioning from off-white (#f8f8f8) at the top to light gray (#e8e8e8) at the bottom.
Studio lighting with soft, diffused shadows beneath the item.
Clean commercial e-commerce product photography style.
The item fills approximately 70-80% of the frame.
No text, labels, watermarks, or branding visible.
Sharp focus, high detail, photorealistic.
Square 1:1 aspect ratio composition.`;

    const dalleResponse = await openaiClient.images.generate({
      model: 'dall-e-3',
      prompt: productPrompt,
      n: 1,
      size: '1024x1024', // DALL-E 3 minimum size, we'll resize
      quality: 'standard',
      response_format: 'b64_json',
    });

    const generatedImageB64 = dalleResponse.data?.[0]?.b64_json;

    if (!generatedImageB64) {
      return new Response(
        JSON.stringify({ error: 'Failed to generate product image' }),
        { status: 500, headers: { 'Content-Type': 'application/json' } }
      );
    }

    // Step 3: Return the image with metadata
    // Note: Resizing to 500x500 will be done client-side to avoid additional server dependencies
    return new Response(
      JSON.stringify({
        success: true,
        itemName,
        image: `data:image/png;base64,${generatedImageB64}`,
        originalSize: 1024,
        targetSize: TARGET_SIZE,
        message: `Generated product image for: ${itemName}`,
      }),
      { status: 200, headers: { 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Enhance image API error:', error);
    
    // Handle specific OpenAI errors
    if (error instanceof OpenAI.APIError) {
      if (error.status === 400 && error.message.includes('content_policy')) {
        return new Response(
          JSON.stringify({ 
            error: 'The image could not be processed due to content restrictions. Please try a different photo.',
            code: 'content_policy'
          }),
          { status: 400, headers: { 'Content-Type': 'application/json' } }
        );
      }
      if (error.status === 429) {
        return new Response(
          JSON.stringify({ 
            error: 'Too many requests. Please wait a moment and try again.',
            code: 'rate_limit'
          }),
          { status: 429, headers: { 'Content-Type': 'application/json' } }
        );
      }
    }

    return new Response(
      JSON.stringify({ error: 'Failed to enhance image. Please try again.' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
