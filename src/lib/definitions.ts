export type Content = {
  id: string;
  title: string;
  description: string;
  type: 'Movie' | 'Series';
  genres: string[];
  releaseDate: string;
  tags: string[];
  posterUrl: string;
  backdropUrl?: string;
  cast: string[];
  director: string;
  country: string;
  year: number;
  duration: number; // in minutes
  rating: number; // e.g. IMDb rating
  ageRating: string; // e.g. "18+", "PG-13"
  trailerUrl: string;
  isFeatured?: boolean;
  tmdbId?: string;
  videoSources?: VideoSource[];
  downloadLinks?: DownloadLink[];
};

export type VideoSource = {
  name: string;
  url: string;
  isPrimary: boolean;
};

export type DownloadLink = {
    name: string;
    url: string;
};

export type Episode = {
  id: string;
  seriesId: string;
  title: string;
  description: string;
  episodeNumber: number;
  releaseDate: string;
  posterUrl: string;
  videoSources: VideoSource[];
  downloadLinks: DownloadLink[];
};

export type Category = {
  id: string;
  name: string;
  description: string;
  type: 'Genre' | 'Tag';
};

export type User = {
  id: string;
  name: string;
  email: string;
  role: 'Admin' | 'Editor' | 'Viewer';
  avatarUrl: string;
};

export interface TmdbSearchResult {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  media_type: 'movie' | 'tv';
}
