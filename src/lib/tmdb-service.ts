
"use server"

import { addContent } from "./content-service";
import { addEpisode } from "./episode-service";
import { getCategories, addCategory } from "./category-service";
import type { Content, Episode } from "./definitions";

const TMDB_API_KEY = process.env.TMDB_API_KEY || "53b8b55c3c2f4959c5d81b49c5464177";
const TMDB_API_URL = 'https://api.themoviedb.org/3';

async function tmdbFetch(path: string, params: Record<string, string> = {}) {
    const url = new URL(`${TMDB_API_URL}${path}`);
    url.searchParams.append('api_key', TMDB_API_KEY!);
    for (const key in params) {
        url.searchParams.append(key, params[key]);
    }
    const response = await fetch(url.toString());
    if (!response.ok) {
        const errorData = await response.json();
        console.error("TMDB API Error:", errorData);
        throw new Error(`TMDB API error: ${response.statusText}`);
    }
    return response.json();
}

export async function searchTmdb(query: string) {
    if (!query) return [];
    const data = await tmdbFetch('/search/multi', { query });
    return data.results
        .filter((r: any) => r.media_type === 'movie' || r.media_type === 'tv')
        .map((r: any) => ({
            id: r.id,
            title: r.title || r.name,
            poster_path: r.poster_path,
            release_date: r.release_date || r.first_air_date,
            media_type: r.media_type,
        }));
}

export async function importFromTmdb(tmdbId: number, mediaType: 'movie' | 'tv') {
    if (mediaType === 'movie') {
        return importMovie(tmdbId);
    } else {
        return importSeries(tmdbId);
    }
}

async function syncGenres(tmdbGenres: { id: number; name: string }[]): Promise<string[]> {
    const existingCategories = await getCategories();
    const existingGenreNames = new Set(existingCategories.filter(c => c.type === 'Genre').map(c => c.name.toLowerCase()));
    
    const newGenres: string[] = [];

    for (const tmdbGenre of tmdbGenres) {
        newGenres.push(tmdbGenre.name);
        if (!existingGenreNames.has(tmdbGenre.name.toLowerCase())) {
            await addCategory({
                name: tmdbGenre.name,
                description: `Genre automatically imported from TMDB.`,
                type: 'Genre',
            });
        }
    }
    return newGenres;
}

async function importMovie(tmdbId: number) {
    const movie = await tmdbFetch(`/movie/${tmdbId}`, { append_to_response: 'credits,videos,keywords' });
    
    const director = movie.credits.crew.find((c: any) => c.job === 'Director');
    const genres = await syncGenres(movie.genres);
    const trailer = movie.videos.results.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');

    const newContent: Omit<Content, 'id'> = {
        tmdbId: String(movie.id),
        title: movie.title,
        description: movie.overview,
        type: 'Movie',
        genres: genres,
        releaseDate: movie.release_date,
        tags: movie.keywords?.keywords?.map((k: any) => k.name) || [],
        posterUrl: movie.poster_path ? `https://image.tmdb.org/t/p/w500${movie.poster_path}` : 'https://placehold.co/300x450.png',
        backdropUrl: movie.backdrop_path ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}` : '',
        cast: movie.credits.cast.slice(0, 10).map((c: any) => c.name),
        director: director?.name || '',
        country: movie.production_countries[0]?.name || '',
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : 0,
        duration: movie.runtime,
        rating: movie.vote_average,
        ageRating: movie.adult ? '18+' : 'PG-13', // This is a simplification
        trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : '',
        videoSources: [], // Video sources need to be added manually
        downloadLinks: []
    };

    return addContent(newContent);
}

async function importSeries(tmdbId: number) {
    const series = await tmdbFetch(`/tv/${tmdbId}`, { append_to_response: 'credits,videos,keywords' });

    const director = series.created_by[0];
    const genres = await syncGenres(series.genres);
    const trailer = series.videos.results.find((v: any) => v.type === 'Trailer' && v.site === 'YouTube');


    const newContent: Omit<Content, 'id'> = {
        tmdbId: String(series.id),
        title: series.name,
        description: series.overview,
        type: 'Series',
        genres: genres,
        releaseDate: series.first_air_date,
        tags: series.keywords?.results?.map((k: any) => k.name) || [],
        posterUrl: series.poster_path ? `https://image.tmdb.org/t/p/w500${series.poster_path}` : 'https://placehold.co/300x450.png',
        backdropUrl: series.backdrop_path ? `https://image.tmdb.org/t/p/original${series.backdrop_path}`: '',
        cast: series.credits.cast.slice(0, 10).map((c: any) => c.name),
        director: director?.name || '',
        country: series.origin_country[0] || '',
        year: series.first_air_date ? new Date(series.first_air_date).getFullYear() : 0,
        duration: series.episode_run_time[0] || 0,
        rating: series.vote_average,
        ageRating: series.adult ? '18+' : 'PG-13',
        trailerUrl: trailer ? `https://www.youtube.com/watch?v=${trailer.key}` : '',
    };
    
    const addedContentResult = await addContent(newContent);
    
    if (!addedContentResult.success || !addedContentResult.id) {
        throw new Error('Failed to add series content');
    }

    const seriesId = addedContentResult.id;

    // Import seasons and episodes
    for (const season of series.seasons) {
        // Skip "Specials" season
        if (season.season_number === 0) continue;

        const seasonDetails = await tmdbFetch(`/tv/${tmdbId}/season/${season.season_number}`);
        for (const episode of seasonDetails.episodes) {
            const newEpisode: Omit<Episode, 'id'> = {
                seriesId: seriesId,
                title: episode.name,
                description: episode.overview,
                episodeNumber: episode.episode_number,
                releaseDate: episode.air_date,
                posterUrl: episode.still_path ? `https://image.tmdb.org/t/p/w500${episode.still_path}` : 'https://placehold.co/400x225.png',
                videoSources: [],
                downloadLinks: [],
            };
            await addEpisode(newEpisode);
        }
    }

    return { success: true };
}
