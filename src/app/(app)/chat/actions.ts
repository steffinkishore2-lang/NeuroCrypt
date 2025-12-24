'use server';

import { chatbotResponse } from '@/ai/flows/chatbot-responses';
import { MOCK_FILES } from '@/lib/data';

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
