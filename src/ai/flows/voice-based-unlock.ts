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
import wav from 'wav';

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

export async function voiceBasedUnlock(input: VoiceBasedUnlockInput): Promise<VoiceBasedUnlockOutput> {
  return voiceBasedUnlockFlow(input);
}

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}

const voiceBasedUnlockFlow = ai.defineFlow(
  {
    name: 'voiceBasedUnlockFlow',
    inputSchema: VoiceBasedUnlockInputSchema,
    outputSchema: VoiceBasedUnlockOutputSchema,
  },
  async input => {
    try {
      // 1. Convert voice data to text
      const {media} = await ai.generate({
        model: ai.model,
        prompt: input.voiceDataUri,
        config: {
          responseModalities: ['AUDIO'],
        },
      });

      if (!media) {
        throw new Error('no media returned');
      }

      const audioBuffer = Buffer.from(
        media.url.substring(media.url.indexOf(',') + 1),
        'base64'
      );
      const convertedWav = 'data:audio/wav;base64,' + (await toWav(audioBuffer));

      const transcriptionResult = await ai.generate({
        model: ai.model,
        prompt: convertedWav,
      });

      const transcribedText = transcriptionResult.text;

      // 2. Validate the transcribed text against the expected key
      const isValidKey = transcribedText?.trim() === input.expectedKey.trim();

      // 3. Placeholder for biometric validation (replace with actual implementation)
      const isBiometricValid = !!input.biometricData; // Assume true if biometric data is provided

      // 4. Determine if the file should be unlocked
      const isUnlocked = isValidKey && isBiometricValid;

      return {
        isUnlocked,
        message: isUnlocked ? 'File unlocked successfully.' : 'Unlock failed. Please check your voice key and biometric data.',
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
