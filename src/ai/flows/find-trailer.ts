'use server';
/**
 * @fileOverview An AI agent for finding content trailers.
 *
 * - findTrailer - A function that finds a trailer URL for a given title.
 * - FindTrailerInput - The input type for the findTrailer function.
 * - FindTrailerOutput - The return type for the findTrailer function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const FindTrailerInputSchema = z.object({
  title: z.string().describe('The title of the content to find a trailer for.'),
});
export type FindTrailerInput = z.infer<typeof FindTrailerInputSchema>;

const FindTrailerOutputSchema = z.object({
  url: z.string().describe('The YouTube URL for the trailer.'),
});
export type FindTrailerOutput = z.infer<typeof FindTrailerOutputSchema>;

export async function findTrailer(input: FindTrailerInput): Promise<FindTrailerOutput> {
  return findTrailerFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findTrailerPrompt',
  input: {schema: FindTrailerInputSchema},
  output: {schema: FindTrailerOutputSchema},
  prompt: `Find the official YouTube trailer URL for a movie or series with the following title: "{{title}}". 
  
The trailer must have Indonesian subtitles available. 
Please verify that the URL is a valid, working video link before returning it. 
Only return the full URL.`,
});

const findTrailerFlow = ai.defineFlow(
  {
    name: 'findTrailerFlow',
    inputSchema: FindTrailerInputSchema,
    outputSchema: FindTrailerOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
