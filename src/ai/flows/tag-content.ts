'use server';
/**
 * @fileOverview An AI agent for tagging content based on its description.
 *
 * - tagContent - A function that suggests tags for content based on its description.
 * - TagContentInput - The input type for the tagContent function.
 * - TagContentOutput - The return type for the tagContent function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const TagContentInputSchema = z.object({
  description: z.string().describe('The description of the content to tag.'),
});
export type TagContentInput = z.infer<typeof TagContentInputSchema>;

const TagContentOutputSchema = z.object({
  tags: z.array(z.string()).describe('An array of suggested tags for the content.'),
});
export type TagContentOutput = z.infer<typeof TagContentOutputSchema>;

export async function tagContent(input: TagContentInput): Promise<TagContentOutput> {
  return tagContentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'tagContentPrompt',
  input: {schema: TagContentInputSchema},
  output: {schema: TagContentOutputSchema},
  prompt: `You are a content tagging expert. Given a description of content, you will suggest a list of tags that can be used to categorize the content.

Description: {{{description}}}

Tags:`, 
});

const tagContentFlow = ai.defineFlow(
  {
    name: 'tagContentFlow',
    inputSchema: TagContentInputSchema,
    outputSchema: TagContentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
