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
  minutes: number;
}

export const SLIDE_IDS = [
  'intro',
  'introTrack',
  'minutes',
  'genres',
  'topSongs',
  'topSong',
  'topArtists',
  'topArtist',
  'album',
  'age',
  'status',
  'twin',
  'summary',
] as const;
export type SlideId = (typeof SLIDE_IDS)[number];

export interface Data {
  theme: string;
  seed: number;
  enabled: Record<SlideId, boolean>;
  profile: { name: string; year: number; avatar: Img };
  intro: { headline: string; sub: string };
  introTrack: { headline: string; date: string; track: Track };
  minutes: { headline: string; minutes: number; percentile: string; peakDay: string; peakMinutes: number };
  genres: { headline: string; items: string[]; note: string };
  topSongs: { headline: string; items: Track[] };
  topSong: { headline: string; note: string };
  topArtists: { headline: string; items: Artist[] };
  topArtist: { headline: string; fanPercent: string; globalRank: number; tied: boolean; spine: string; serial: string; grayscale: boolean };
  album: { headline: string; title: string; artist: string; cover: Img; plays: number; note: string };
  age: { headline: string; age: number; lastYear: number; note: string };
  status: { headline: string; title: string; description: string };
  twin: { headline: string; city: string; country: string; gift: Track; note: string };
  summary: { headline: string };
}
