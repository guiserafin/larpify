import type { Data, SlideId } from './types';

export const SLIDE_LABELS: Record<SlideId, string> = {
  introTrack: 'Primeira música do ano',
  minutes: 'Minutos ouvidos',
  age: 'Idade musical',
  genres: 'Gêneros mais ouvidos',
  status: 'Status musical',
  topSong: 'Música mais ouvida',
  topSongs: 'Músicas mais ouvidas',
  topArtist: 'Artista nº 1',
  topArtists: 'Top 5 artistas',
  summary: 'Resumo',
};

export const STATUS_PRESETS: { title: string; description: string }[] = [
  { title: 'O Explorador', description: 'Você não fica parado: este ano passeou por {estilos} estilos musicais.' },
  { title: 'O Fiel', description: 'Quando você gosta, você gosta. Mesmo com {estilos} estilos no radar, seus favoritos ouviram tudo de você.' },
  { title: 'O Maratonista', description: 'Fones no ouvido do café da manhã até a última notificação.' },
  { title: 'O Camaleão', description: 'Cada estação, uma versão sua: {estilos} estilos musicais no total.' },
  { title: 'O Nostálgico', description: 'Você vive no presente, mas o seu coração mora em outra década.' },
  { title: 'O Pioneiro', description: 'Você ouviu antes de virar hit. E fez questão de contar pra todo mundo.' },
];

export const DEFAULT_DATA: Data = {
  enabled: {
    introTrack: true,
    minutes: true,
    age: true,
    genres: true,
    status: true,
    topSong: true,
    topSongs: true,
    topArtist: true,
    topArtists: true,
    summary: true,
  },
  profile: { name: 'Gui', year: 2026, footer: 'made by larpify' },
  introTrack: {
    headline: 'Minha primeira música de {ano}',
    date: '1 de janeiro às 00:04',
    track: { title: 'Fogos de Neon', artist: 'Lua Vermelha', cover: null, plays: 0 },
  },
  minutes: { headline: 'Meus minutos ouvidos', minutes: 48213, note: '', peakDay: '', peakMinutes: 0 },
  age: { headline: 'Minha idade musical', age: 31, lastYear: 27, note: '' },
  genres: {
    headline: 'Meus gêneros mais ouvidos',
    items: ['Indie brasileiro', 'Bedroom pop', 'Pagode baiano', 'Synthwave', 'MPB lo-fi'],
    note: '',
  },
  status: {
    headline: 'Meu status musical',
    title: 'O Explorador',
    description: 'Você não fica parado: este ano passeou por {estilos} estilos musicais.',
    styles: 36,
  },
  topSong: { headline: 'Minha música mais ouvida', note: '' },
  topSongs: {
    headline: 'Minhas músicas mais ouvidas',
    items: [
      { title: 'Céu de Fevereiro', artist: 'Os Cometas, Marina Duna', cover: null, plays: 287 },
      { title: 'Sinal Fechado no Leblon', artist: 'Marina Duna', cover: null, plays: 214 },
      { title: 'Glitter na Calçada', artist: 'Bando Elétrico, Teo Sal', cover: null, plays: 198 },
      { title: 'Última Linha do Metrô', artist: 'Lua Vermelha', cover: null, plays: 176 },
      { title: 'Mapa sem Norte', artist: 'Teo Sal', cover: null, plays: 151 },
    ],
  },
  topArtist: { headline: 'Artista que mais ouvi', brand: 'Retrospectiva', spine: '{n}º artista que você mais ouviu', grayscale: false },
  topArtists: {
    headline: 'Artistas que mais ouvi',
    items: [
      { name: 'Os Cometas', image: null, fanPercent: '4%', fanRank: 412905, tied: false },
      { name: 'Marina Duna', image: null, fanPercent: '12%', fanRank: 1873220, tied: true },
      { name: 'Lua Vermelha', image: null, fanPercent: '2%', fanRank: 96340, tied: false },
      { name: 'Bando Elétrico', image: null, fanPercent: '19%', fanRank: 2250117, tied: false },
      { name: 'Teo Sal', image: null, fanPercent: '7%', fanRank: 530884, tied: false },
    ],
  },
  summary: { artistsLabel: 'Artistas que mais ouvi', songsLabel: 'Músicas mais ouvidas' },
};

export function fill(text: string, d: Data): string {
  return text
    .replace(/\{nome\}/gi, d.profile.name || 'Você')
    .replace(/\{ano\}/gi, String(d.profile.year));
}

export const fmt = (n: number) => new Intl.NumberFormat('pt-BR').format(Math.round(n || 0));
