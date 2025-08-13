import type { Content, Category, User } from './definitions';

export const mockUsers: User[] = [
  { id: '1', name: 'Admin User', email: 'admin@streamdeck.com', role: 'Admin', avatarUrl: 'https://placehold.co/40x40.png' },
  { id: '2', name: 'Editor User', email: 'editor@streamdeck.com', role: 'Editor', avatarUrl: 'https://placehold.co/40x40.png' },
  { id: '3', name: 'Viewer User', email: 'viewer@streamdeck.com', role: 'Viewer', avatarUrl: 'https://placehold.co/40x40.png' },
];

export const mockCategories: Category[] = [
  { id: '1', name: 'Action' },
  { id: '2', name: 'Comedy' },
  { id: '3', name: 'Drama' },
  { id: '4', name: 'Sci-Fi' },
  { id: '5', name: 'Horror' },
];

export const mockContent: Content[] = [
  {
    id: '1',
    title: 'Cosmic Odyssey',
    description: 'A thrilling journey through space and time.',
    type: 'Movie',
    genres: ['Sci-Fi'],
    releaseDate: '2023-10-26',
    tags: ['space', 'adventure', 'aliens'],
    posterUrl: 'https://placehold.co/300x450.png',
    cast: ['Alex Ray', 'Zoe Vega'],
    director: 'Jane Doe',
    country: 'USA',
    year: 2023,
    duration: 148,
    rating: 8.8,
    ageRating: 'PG-13',
    trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  },
  {
    id: '2',
    title: 'The Last Laugh',
    description: 'A stand-up comedian gets one last shot at fame.',
    type: 'Movie',
    genres: ['Comedy', 'Drama'],
    releaseDate: '2024-01-15',
    tags: ['comedy', 'drama', 'stand-up'],
    posterUrl: 'https://placehold.co/300x450.png',
    cast: ['Mike Rophone', 'Jen Giggles'],
    director: 'John Smith',
    country: 'USA',
    year: 2024,
    duration: 120,
    rating: 7.5,
    ageRating: 'R',
    trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ'
  },
];
