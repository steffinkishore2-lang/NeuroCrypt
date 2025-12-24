'use server';

import { chatbotResponse } from '@/ai/flows/chatbot-responses';
import { MOCK_FILES } from '@/lib/data';
import { voiceBasedUnlock } from '@/ai/flows/voice-based-unlock';
import { textToSpeech } from '@/ai/flows/text-to-speech';
import { describeImage } from '@/ai/flows/describe-image';

type HandleMessageResult = 
  | { action: 'chat'; response: string; audioDataUri?: string; }
  | { action: 'unlock'; fileId: string; fileName: string; }
  | { action: 'error'; error: string; };

export async function handleUserMessage(message: string): Promise<HandleMessageResult> {
  // In a real app, keys would be hashed and checked against a database.
  // For this demo, we'll try to match against *any* file's secret key.
  for (const file of MOCK_FILES) {
    try {
      // We can use the voice unlock flow for text as well by simulating a data URI.
      // The AI is smart enough to handle the "transcription" of plain text.
      const result = await voiceBasedUnlock({
        voiceDataUri: `data:text/plain;base64,${Buffer.from(message).toString('base64')}`,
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
      console.error(`Error during text unlock for key "${file.secretKey}":`, error);
      // Continue to the next key if one fails
    }
  }

  // If no key matched, treat it as a normal chat message.
  try {
    const aiResponse = await chatbotResponse({ query: message });
    
    // Generate audio for the chat response
    const ttsResponse = await textToSpeech({ text: aiResponse.response });
    
    return {
      action: 'chat',
      response: aiResponse.response,
      audioDataUri: ttsResponse.audioDataUri,
    };
  } catch (error) {
    console.error('Error calling chatbot or TTS AI:', error);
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
  
  // If no key matched, let the user know.
  // We don't call the chatbot here because it could be a failed voice attempt
  // and we don't want to transcribe it into a query.
  return {
    action: 'error',
    error: "I couldn't match that to a secret key. Please try speaking clearly, or type the key in the chat."
  };
}

export async function handleImageMessage(
  imageDataUri: string
): Promise<HandleMessageResult> {
  try {
    const aiResponse = await describeImage({ imageDataUri });
    const ttsResponse = await textToSpeech({ text: aiResponse.description });

    return {
      action: 'chat',
      response: aiResponse.description,
      audioDataUri: ttsResponse.audioDataUri,
    };
  } catch (error) {
    console.error('Error handling image message:', error);
    return {
      action: 'error',
      error: 'I am currently unable to process images. Please try again later.'
    };
  }
}
