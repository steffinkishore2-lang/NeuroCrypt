'use server';

/**
 * @fileOverview Anomaly detection AI agent.
 *
 * - analyzeAccessPatterns - A function that handles the analysis of access patterns.
 * - AnomalyDetectionInput - The input type for the analyzeAccessPatterns function.
 * - AnomalyDetectionOutput - The return type for the analyzeAccessPatterns function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnomalyDetectionInputSchema = z.object({
  accessLogs: z
    .string()
    .describe('A string of access logs from NeuroGuard usage.'),
});
export type AnomalyDetectionInput = z.infer<typeof AnomalyDetectionInputSchema>;

const AnomalyDetectionOutputSchema = z.object({
  summary: z.string().describe('A summary of access patterns.'),
  anomalies: z.array(z.string()).describe('An array of any anomalies detected in the logs.'),
  reasoning: z
    .string()
    .describe('The reasoning behind why the detected patterns are considered anomalous.'),
});
export type AnomalyDetectionOutput = z.infer<typeof AnomalyDetectionOutputSchema>;

export async function analyzeAccessPatterns(
  input: AnomalyDetectionInput
): Promise<AnomalyDetectionOutput> {
  return analyzeAccessPatternsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeAccessPatternsPrompt',
  input: {schema: AnomalyDetectionInputSchema},
  output: {schema: AnomalyDetectionOutputSchema},
  prompt: `You are a security analyst tasked with identifying unusual access patterns in NeuroGuard vault usage.

  Analyze the following access logs and identify any anomalies, providing a summary of the access patterns, a list of detected anomalies, and the reasoning behind why these patterns are considered anomalous. Focus on patterns that deviate from typical user behavior, such as unusual access times, frequency, or file access combinations.

  Access Logs:
  {{accessLogs}}`,
});

const analyzeAccessPatternsFlow = ai.defineFlow(
  {
    name: 'analyzeAccessPatternsFlow',
    inputSchema: AnomalyDetectionInputSchema,
    outputSchema: AnomalyDetectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
