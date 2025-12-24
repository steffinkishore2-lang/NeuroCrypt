import { config } from 'dotenv';
config();

import '@/ai/flows/anomaly-detection.ts';
import '@/ai/flows/voice-based-unlock.ts';
import '@/ai/flows/chatbot-responses.ts';
import '@/ai/flows/text-to-speech.ts';
import '@/ai/flows/describe-image.ts';
