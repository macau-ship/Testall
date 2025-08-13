import { config } from 'dotenv';
config();

import '@/ai/flows/tag-content.ts';
import '@/ai/flows/import-from-tmdb.ts';
import '@/ai/flows/find-trailer.ts';
