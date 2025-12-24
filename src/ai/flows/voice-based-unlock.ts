'use server';

/**
 * @fileOverview Implements the voice-based unlock flow for NeuroGuard, allowing users to unlock files using their voice and biometric authentication.
 *
 * - voiceBasedUnlock - A function that handles the voice-based unlock process.
 * - VoiceBasedUnlockInput - The input type for the voiceBasedUnlock function.
 * - VoiceBasedUnlockOutput - The return type for the voiceBasedUnlock function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const VoiceBasedUnlockInputSchema = z.object({
  voiceDataUri: z
    .string()
    .describe(
      "A voice recording of the secret key, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
  biometricData: z
    .string()
    .optional()
    .describe('Biometric data for authentication (e.g., face or fingerprint scan).'),
  expectedKey: z.string().describe('The expected secret key to match against.'),
});
export type VoiceBasedUnlockInput = z.infer<typeof VoiceBasedUnlockInputSchema>;

const VoiceBasedUnlockOutputSchema = z.object({
  isUnlocked: z.boolean().describe('Whether the file is unlocked.'),
  message: z.string().describe('A message indicating the status of the unlock attempt.'),
});
export type VoiceBasedUnlockOutput = z.infer<typeof VoiceBasedUnlockOutputSchema>;

const VerificationSchema = z.object({
  verified: z.boolean().describe('Whether the spoken phrase matches the secret key.'),
});

const verificationPrompt = ai.definePrompt({
    name: 'secretKeyVerificationPrompt',
    input: { schema: z.object({ audio: z.string(), key: z.string() }) },
    output: { schema: VerificationSchema },
    prompt: `You are a security verification system. Your task is to determine if the spoken phrase in the provided audio matches the given secret key. The match should be case-insensitive and ignore surrounding punctuation or conversational filler.

Secret Key: "{{key}}"
Spoken Audio: {{media url=audio}}

Does the spoken phrase contain the secret key? Respond with only 'yes' or 'no' in the 'verified' field.`,
});

export async function voiceBasedUnlock(input: VoiceBasedUnlockInput): Promise<VoiceBasedUnlockOutput> {
  return voiceBasedUnlockFlow(input);
}


const voiceBasedUnlockFlow = ai.defineFlow(
  {
    name: 'voiceBasedUnlockFlow',
    inputSchema: VoiceBasedUnlockInputSchema,
    outputSchema: VoiceBasedUnlockOutputSchema,
  },
  async input => {
    try {
      const { output } = await verificationPrompt({
          audio: input.voiceDataUri,
          key: input.expectedKey,
      });

      if (output === null || typeof output.verified !== 'boolean') {
          throw new Error('AI verification failed to produce a valid result.');
      }
      
      const isValidKey = output.verified;

      // Biometric validation is optional and currently simulated
      const isBiometricValid = true; 

      const isUnlocked = isValidKey && isBiometricValid;

      return {
        isUnlocked,
        message: isUnlocked ? 'File unlocked successfully.' : 'Unlock failed. The spoken key did not match.',
      };
    } catch (error: any) {
      console.error('Error during voice-based unlock:', error);
      return {
        isUnlocked: false,
        message: `Unlock failed: ${error.message || 'An unexpected error occurred.'}`,
      };
    }
  }
);
