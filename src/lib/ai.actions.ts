'use server';

import { generateInterviewInsights, InterviewInsightsInput } from '@/ai/flows/interview-insights';
import { extractCareLogData as extractCareLogDataFlow } from '@/ai/flows/extract-carelog-flow';
import type { ExtractCareLogInput, ExtractCareLogOutput, RecommendationPayload } from '@/lib/types';
import { recommendCaregivers as recommendCaregiversFlow } from '@/ai/flows/recommend-caregivers-flow';
import { generateAi360Summary, Ai360SummaryInput } from '@/ai/flows/ai-360-summary-flow';

/**
 * Server Action to generate AI insights for a caregiver interview.
 *
 * This function is called from the client and executes on the server.
 * It takes the candidate's profile and interview feedback, passes it
 * to a Genkit flow, and returns the AI-generated analysis.
 *
 * @param payload - The sanitized data for the candidate and interview.
 * @returns An object containing the AI-generated insight.
 */
export async function getAiInterviewInsights(payload: InterviewInsightsInput) {
  try {
    // Ensure payload is a plain object without any hidden Firestore properties
    const sanitizedPayload = JSON.parse(JSON.stringify(payload));
    const result = await generateInterviewInsights(sanitizedPayload);
    return { aiGeneratedInsight: result.aiGeneratedInsight };
  } catch (e: any) {
    console.error("Error in getAiInterviewInsights Server Action:", e);
    // Propagate a clear error message to the client.
    return { error: `An error occurred while generating AI insights: ${e.message}` };
  }
}

/**
 * Server Action to extract text and data from a care log image.
 *
 * @param payload - The image data to process.
 * @returns An object containing the extracted text and shift date/time.
 */
export async function extractCareLogData(payload: ExtractCareLogInput): Promise<ExtractCareLogOutput | { error: string }> {
  try {
    const sanitizedPayload = JSON.parse(JSON.stringify(payload));
    const result = await extractCareLogDataFlow(sanitizedPayload);
    return result;
  } catch (e: any) {
    console.error("Error in extractCareLogData Server Action:", e);
    return { error: `An error occurred while processing the image: ${e.message}` };
  }
}

export async function getAiCaregiverRecommendations(payload: RecommendationPayload) {
  try {
    const sanitizedPayload = JSON.parse(JSON.stringify(payload));
    const result = await recommendCaregiversFlow(sanitizedPayload);
    return result;
  } catch (e: any) {
    console.error("Error in getCaregiverRecommendations Server Action:", e);
    return { error: `An error occurred while generating recommendations: ${e.message}` };
  }
}

/**
 * Server Action to generate a comprehensive 360 summary.
 */
export async function getAi360Summary(payload: Ai360SummaryInput) {
  try {
    const sanitizedPayload = JSON.parse(JSON.stringify(payload));
    const result = await generateAi360Summary(sanitizedPayload);
    return result;
  } catch (e: any) {
    console.error("Error in getAi360Summary Server Action:", e);
    return { error: `AI summary failed: ${e.message}` };
  }
}
