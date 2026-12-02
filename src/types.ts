export type Img = string | null;

export interface Track {
  title: string;
  artist: string;
  cover: Img;
  plays: number;
}

export interface Artist {
  name: string;
  image: Img;
  fanPercent: string;
  fanRank: number;
  tied: boolean;
}

export const SLIDE_IDS = [
  'introTrack',
  'minutes',
  'age',
  'genres',
  'status',
  'topSong',
  'topSongs',
  'topArtist',
  'topArtists',
  'summary',
] as const;
export type SlideId = (typeof SLIDE_IDS)[number];

export interface Data {
  enabled: Record<SlideId, boolean>;
  profile: { name: string; year: number; footer: string };
  introTrack: { headline: string; date: string; track: Track };
  minutes: { headline: string; minutes: number; note: string; peakDay: string; peakMinutes: number };
  age: { headline: string; age: number; lastYear: number; note: string };
  genres: { headline: string; items: string[]; note: string };
  status: { headline: string; title: string; description: string; styles: number };
  topSong: { headline: string; note: string };
  topSongs: { headline: string; items: Track[] };
  topArtist: { headline: string; brand: string; spine: string; grayscale: boolean };
  topArtists: { headline: string; items: Artist[] };
  summary: { artistsLabel: string; songsLabel: string };
}
