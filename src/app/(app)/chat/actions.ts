'use server';

import { chatbotResponse } from '@/ai/flows/chatbot-responses';
import { MOCK_FILES } from '@/lib/data';
import { voiceBasedUnlock } from '@/ai/flows/voice-based-unlock';

type HandleMessageResult = 
  | { action: 'chat'; response: string; }
  | { action: 'unlock'; fileId: string; fileName: string; }
  | { action: 'error'; error: string; };

export async function handleUserMessage(message: string): Promise<HandleMessageResult> {
  // In a real app, keys would be hashed and checked against a database.
  // For this demo, we'll do a simple string match against our mock data.
  const trimmedMessage = message.trim().toLowerCase();

  const fileToUnlock = MOCK_FILES.find(file => file.secretKey.toLowerCase() === trimmedMessage);

  if (fileToUnlock) {
    return {
      action: 'unlock',
      fileId: fileToUnlock.id,
      fileName: fileToUnlock.name,
    };
  }

  // If it's not a key, treat it as a normal chat message.
  try {
    const aiResponse = await chatbotResponse({ query: message });
    return {
      action: 'chat',
      response: aiResponse.response,
    };
  } catch (error) {
    console.error('Error calling chatbot AI:', error);
    return {
      action: 'error',
      error: 'I am currently unable to process chat messages. Please try again later.'
    };
  }
}


export async function handleVoiceMessage(
  voiceDataUri: string
): Promise<HandleMessageResult> {
  // In this demo, we'll try to match against *any* file's secret key.
  // A real app might have the user select a file first.
  for (const file of MOCK_FILES) {
    try {
      const result = await voiceBasedUnlock({
        voiceDataUri,
        expectedKey: file.secretKey,
      });

      if (result.isUnlocked) {
        return {
          action: 'unlock',
          fileId: file.id,
          fileName: file.name,
        };
      }
    } catch (error) {
      console.error(`Error during voice unlock for key "${file.secretKey}":`, error);
      // Continue to the next key if one fails
    }
  }

  // If no key matched, return a chat response.
  try {
    const aiResponse = await chatbotResponse({ query: "I tried to unlock a file with my voice but it didn't work." });
    return {
      action: 'chat',
      response: aiResponse.response,
    };
  } catch (error) {
    console.error('Error calling chatbot AI:', error);
    return {
      action: 'error',
      error: 'I could not understand your voice command. Please try again.'
    };
  }
}
