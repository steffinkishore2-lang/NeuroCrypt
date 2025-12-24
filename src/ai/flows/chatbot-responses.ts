'use server';

/**
 * @fileOverview This file contains the Genkit flow for generating chatbot responses.
 * It takes a user query as input and returns a relevant chatbot response.
 *
 * @interface ChatbotResponseInput - The input type for the chatbotResponse function.
 * @interface ChatbotResponseOutput - The output type for the chatbotResponse function.
 * @function chatbotResponse - A function that generates a chatbot response based on user input.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ChatbotResponseInputSchema = z.object({
  query: z.string().describe('The user query to the chatbot.'),
});
export type ChatbotResponseInput = z.infer<typeof ChatbotResponseInputSchema>;

const ChatbotResponseOutputSchema = z.object({
  response: z.string().describe('The chatbot response to the user query.'),
});
export type ChatbotResponseOutput = z.infer<typeof ChatbotResponseOutputSchema>;

export async function chatbotResponse(input: ChatbotResponseInput): Promise<ChatbotResponseOutput> {
  return chatbotResponseFlow(input);
}

const chatbotResponsePrompt = ai.definePrompt({
  name: 'chatbotResponsePrompt',
  input: {schema: ChatbotResponseInputSchema},
  output: {schema: ChatbotResponseOutputSchema},
  prompt: `You are a helpful and informative chatbot designed to assist users with a secure file vault application.

  Respond to the following user query:
  {{query}}
  `,
});

const chatbotResponseFlow = ai.defineFlow(
  {
    name: 'chatbotResponseFlow',
    inputSchema: ChatbotResponseInputSchema,
    outputSchema: ChatbotResponseOutputSchema,
  },
  async input => {
    const {output} = await chatbotResponsePrompt(input);
    return output!;
  }
);
