'use server';
/**
 * @fileOverview An AI agent for importing content from TMDB.
 *
 * - importFromTmdbFlow - A function that imports content from TMDB.
 * - ImportFromTmdbInput - The input type for the importFromTmdbFlow function.
 * - ImportFromTmdbOutput - The return type for the importFromTmdbFlow function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import { importFromTmdb as importFromTmdbService, searchTmdb } from '@/lib/tmdb-service';

const ImportFromTmdbInputSchema = z.object({
  tmdbId: z.number().describe('The TMDB ID of the content to import.'),
  mediaType: z.enum(['movie', 'tv']).describe('The type of content to import.'),
});
export type ImportFromTmdbInput = z.infer<typeof ImportFromTmdbInputSchema>;

const ImportFromTmdbOutputSchema = z.object({
  success: z.boolean().describe('Whether the import was successful.'),
});
export type ImportFromTmdbOutput = z.infer<typeof ImportFromTmdbOutputSchema>;

export async function importFromTmdb(input: ImportFromTmdbInput): Promise<ImportFromTmdbOutput> {
  return importFromTmdbFlow(input);
}

const importFromTmdbFlow = ai.defineFlow(
  {
    name: 'importFromTmdbFlow',
    inputSchema: ImportFromTmdbInputSchema,
    outputSchema: ImportFromTmdbOutputSchema,
  },
  async ({ tmdbId, mediaType }) => {
    await importFromTmdbService(tmdbId, mediaType);
    return { success: true };
  }
);


// Search flow
const SearchTmdbInputSchema = z.object({
  query: z.string().describe('The search query.'),
});
export type SearchTmdbInput = z.infer<typeof SearchTmdbInputSchema>;

const SearchTmdbOutputSchema = z.object({
  results: z.array(z.object({
    id: z.number(),
    title: z.string(),
    poster_path: z.string().nullable(),
    release_date: z.string(),
    media_type: z.string(),
  })),
});
export type SearchTmdbOutput = z.infer<typeof SearchTmdbOutputSchema>;

export async function searchTmdbFlow(input: SearchTmdbInput): Promise<SearchTmdbOutput> {
    const results = await searchTmdb(input.query);
    return { results };
}
