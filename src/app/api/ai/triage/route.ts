import { streamText } from 'ai';
import { models, systemPrompts } from '@/lib/ai/config';
import { z } from 'zod';
import { getCategoryById } from '@/data/injury-categories';

// Schema for guided triage input (structured + freeform)
const guidedTriageSchema = z.object({
  category: z.string().optional(),
  severity_hint: z.enum(['mild', 'moderate', 'severe', 'life_threatening']).optional(),
  patient_age_group: z.enum(['adult', 'child', 'infant']).optional(),
  additional_context: z.record(z.string(), z.string()).optional(),
  description: z.string().optional(),
}).refine(
  (data) => data.category || data.description,
  { message: 'Please select a category or describe the issue' }
);

// Map severity hint to triage severity
function mapSeverityHint(hint: string | undefined): string | undefined {
  if (!hint) return undefined;
  const mapping: Record<string, string> = {
    mild: 'low',
    moderate: 'moderate',
    severe: 'high',
    life_threatening: 'emergency',
  };
  return mapping[hint];
}

// Build a comprehensive prompt from structured input
function buildPrompt(input: z.infer<typeof guidedTriageSchema>): string {
  const parts: string[] = [];

  // Category context
  if (input.category) {
    const categoryConfig = getCategoryById(input.category);
    if (categoryConfig) {
      parts.push(`Injury Category: ${categoryConfig.label}`);
      
      if (input.severity_hint) {
        const severityDesc = categoryConfig.severityDescriptions[input.severity_hint];
        parts.push(`User-indicated severity: ${input.severity_hint.replace('_', '-')} - "${severityDesc}"`);
      }
    }
  }

  // Patient information
  if (input.patient_age_group) {
    const ageLabels: Record<string, string> = {
      adult: 'Adult (13+ years)',
      child: 'Child (1-12 years)',
      infant: 'Infant (under 1 year)',
    };
    parts.push(`Patient: ${ageLabels[input.patient_age_group]}`);
  }

  // Additional context from follow-up questions
  if (input.additional_context && Object.keys(input.additional_context).length > 0) {
    const contextLines = Object.entries(input.additional_context).map(([key, value]) => {
      // Format the key and value for readability
      const formattedKey = key.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
      return `${formattedKey}: ${value}`;
    });
    parts.push(`Additional information:\n${contextLines.join('\n')}`);
  }

  // Freeform description
  if (input.description) {
    parts.push(`User description: "${input.description}"`);
  }

  return parts.join('\n\n');
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const input = guidedTriageSchema.parse(body);

    // Build the prompt from structured input
    const situationContext = buildPrompt(input);
    
    // Determine if we have severity hints to guide the AI
    const severityGuidance = input.severity_hint === 'life_threatening'
      ? '\n\nIMPORTANT: User has indicated this may be life-threatening. Carefully assess and set requires_911 appropriately.'
      : '';

    // Determine patient type from input
    const patientTypeHint = input.patient_age_group
      ? `\n\nNote: Patient is ${input.patient_age_group}. Ensure patient_type in response reflects this.`
      : '';

    const result = streamText({
      model: models.triage,
      system: systemPrompts.triage,
      prompt: `Analyze this emergency situation and provide triage information:

${situationContext}${severityGuidance}${patientTypeHint}

Based on all the information provided, respond with a JSON object containing:
{
  "severity": "low" | "moderate" | "high" | "emergency",
  "body_part": "string describing affected area",
  "injury_type": "string describing type of injury",
  "patient_type": "adult" | "child" | "infant" | "unknown",
  "keywords": ["array", "of", "relevant", "keywords"],
  "requires_911": true | false,
  "summary": "Brief calm summary of the situation and what help is needed"
}

Consider the user-provided severity indication but use your medical knowledge to assess the true severity.
If this is a life-threatening emergency, set requires_911 to true and severity to "emergency".
Keep the summary calm and reassuring while being accurate about the situation.`,
    });

    return result.toTextStreamResponse();
  } catch (error) {
    console.error('Triage API error:', error);
    return new Response(
      JSON.stringify({ error: 'Failed to process triage request' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
