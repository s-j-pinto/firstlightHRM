'use server';
/**
 * @fileOverview A specialized AI agent for generating a 360-degree candidate summary.
 * 
 * - generateAi360Summary - Function to synthesize interview results into a concise summary and recommendation.
 * - Ai360SummaryInput - The structured input data including situations, skills, and logistics.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const Ai360SummaryInputSchema = z.object({
  fullName: z.string(),
  candidateRating: z.string(),
  finalNotes: z.string().optional(),
  situations: z.array(z.object({
    question: z.string(),
    answer: z.string()
  })).describe('Interview questions and the candidate\'s detailed responses'),
  skills: z.array(z.string()).describe('List of verified technical and soft skills'),
  transportation: z.array(z.object({
    label: z.string(),
    value: z.string()
  })).describe('Logistical and transportation details'),
});
export type Ai360SummaryInput = z.infer<typeof Ai360SummaryInputSchema>;

const Ai360SummaryOutputSchema = z.object({
  summary: z.string().describe('A professional synthesis of the candidate\'s profile and a definitive hiring recommendation (max 250 words).'),
});
export type Ai360SummaryOutput = z.infer<typeof Ai360SummaryOutputSchema>;

export async function generateAi360Summary(input: Ai360SummaryInput): Promise<Ai360SummaryOutput> {
  return ai360SummaryFlow(input);
}

const summaryPrompt = ai.definePrompt({
  name: 'ai360SummaryPrompt',
  input: { schema: Ai360SummaryInputSchema },
  output: { schema: Ai360SummaryOutputSchema },
  model: 'googleai/gemini-2.5-flash-lite',
  prompt: `You are an expert HR director for FirstLight Home Care. Your task is to provide a comprehensive "360 Summary" and hiring recommendation for a caregiver candidate.

**Candidate Name:** {{fullName}}
**Current Rating:** {{candidateRating}}
**Latest Assessment Notes:** {{{finalNotes}}}

**Interview Situations & Responses:**
{{#each situations}}
- Q: {{ question }}
  A: {{{ answer }}}
{{/each}}

**Verified Skills & Experience:**
{{#each skills}}
- {{ this }}
{{/each}}

**Transportation & Logistics:**
{{#each transportation}}
- {{ label }}: {{{ value }}}
{{/each}}

**Task:**
Synthesize all the information above. Evaluate their technical competence, soft skills (as revealed in the situations), and logistical reliability (transportation). 
Provide a professional, objective summary and a clear "Recommend", "Proceed with Caution", or "Do Not Recommend" decision with justification.

**Constraint:**
The entire response MUST be under 250 words. Focus on the most critical insights that would influence a hiring decision. Optimize for clarity and impact.`,
});

const ai360SummaryFlow = ai.defineFlow(
  {
    name: 'ai360SummaryFlow',
    inputSchema: Ai360SummaryInputSchema,
    outputSchema: Ai360SummaryOutputSchema,
  },
  async (input) => {
    const { output } = await summaryPrompt(input);
    if (!output) throw new Error("AI failed to generate 360 summary.");
    return output;
  }
);
