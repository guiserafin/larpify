import type { Data, SlideId } from './types';

export const SLIDE_LABELS: Record<SlideId, string> = {
  intro: 'Abertura',
  introTrack: 'Música de estreia',
  minutes: 'Minutos ouvidos',
  genres: 'Top gêneros',
  topSongs: 'Top músicas',
  topSong: 'Música nº 1',
  topArtists: 'Top artistas',
  topArtist: 'Artista nº 1',
  album: 'Álbum do ano',
  age: 'Idade musical',
  status: 'Status sonoro',
  twin: 'Gêmeo sonoro',
  summary: 'Resumo',
};

export const STATUS_PRESETS: { title: string; description: string }[] = [
  { title: 'O Explorador', description: 'Você não fica parado: metade do seu ano foi descobrindo sons novos.' },
  { title: 'O Fiel', description: 'Quando você gosta, você gosta. Seus favoritos ouviram tudo de você.' },
  { title: 'O Maratonista', description: 'Fones no ouvido do café da manhã até a última notificação.' },
  { title: 'O Camaleão', description: 'Cada estação do ano, uma versão diferente de você.' },
  { title: 'O Nostálgico', description: 'Você vive no presente, mas o seu coração mora em outra década.' },
  { title: 'O Pioneiro', description: 'Você ouviu antes de virar hit. E fez questão de contar pra todo mundo.' },
];

export const DEFAULT_DATA: Data = {
  theme: 'aurora',
  seed: 7,
  enabled: {
    intro: true,
    introTrack: true,
    minutes: true,
    genres: true,
    topSongs: true,
    topSong: true,
    topArtists: true,
    topArtist: true,
    album: true,
    age: true,
    status: true,
    twin: true,
    summary: true,
  },
  profile: { name: 'Gui', year: 2026, avatar: null },
  intro: {
    headline: '{nome}, o seu {ano} teve trilha sonora.',
    sub: 'Bora relembrar como foi?',
  },
  introTrack: {
    headline: 'A primeira música que você ouviu em {ano}',
    date: '1º de janeiro, 00:04',
    track: { title: 'Fogos de Neon', artist: 'Lua Vermelha', cover: null, plays: 0 },
  },
  minutes: {
    headline: 'Você passou',
    minutes: 48213,
    percentile: 'Isso te coloca no top 2% dos ouvintes do Brasil.',
    peakDay: '14 de março',
    peakMinutes: 612,
  },
  genres: {
    headline: 'Seus gêneros do ano',
    items: ['Indie brasileiro', 'Bedroom pop', 'Pagode baiano', 'Synthwave', 'MPB lo-fi'],
    note: 'Ao todo, você passeou por 74 gêneros.',
  },
  topSongs: {
    headline: 'Suas músicas mais ouvidas',
    items: [
      { title: 'Céu de Fevereiro', artist: 'Os Cometas', cover: null, plays: 287 },
      { title: 'Sinal Fechado no Leblon', artist: 'Marina Duna', cover: null, plays: 214 },
      { title: 'Glitter na Calçada', artist: 'Bando Elétrico', cover: null, plays: 198 },
      { title: 'Última Linha do Metrô', artist: 'Lua Vermelha', cover: null, plays: 176 },
      { title: 'Mapa sem Norte', artist: 'Teo Sal', cover: null, plays: 151 },
    ],
  },
  topSong: {
    headline: 'Sua música do ano',
    note: 'Você não conseguiu largar essa nem por um segundo.',
  },
  topArtists: {
    headline: 'Seus artistas do ano',
    items: [
      { name: 'Os Cometas', image: null, minutes: 6120 },
      { name: 'Marina Duna', image: null, minutes: 4870 },
      { name: 'Lua Vermelha', image: null, minutes: 3955 },
      { name: 'Bando Elétrico', image: null, minutes: 2410 },
      { name: 'Teo Sal', image: null, minutes: 1988 },
    ],
  },
  topArtist: {
    headline: 'Meu artista do ano',
    fanPercent: '0,1%',
    globalRank: 180476,
    tied: true,
    spine: '1º artista do ano',
    serial: '897',
    grayscale: true,
  },
  album: {
    headline: 'O álbum que ficou no repeat',
    title: 'Topografia do Afeto',
    artist: 'Os Cometas',
    cover: null,
    plays: 1342,
    note: 'Você ouviu esse disco de ponta a ponta 41 vezes.',
  },
  age: {
    headline: 'Sua idade musical é',
    age: 31,
    lastYear: 27,
    note: 'Seu gosto envelheceu feito vinho. Ou feito um vinil.',
  },
  status: {
    headline: 'Seu status sonoro',
    title: 'O Explorador',
    description: 'Você não fica parado: metade do seu ano foi descobrindo sons novos.',
  },
  twin: {
    headline: 'Seu gêmeo sonoro mora em',
    city: 'Lisboa',
    country: 'Portugal',
    gift: { title: 'Maré Alta', artist: 'Clara Vento', cover: null, plays: 0 },
    note: 'Alguém do outro lado do oceano ouve exatamente como você. E te deixou um presente:',
  },
  summary: { headline: 'Meu {ano} no Larpify' },
};

export function fill(text: string, d: Data): string {
  return text
    .replace(/\{nome\}/gi, d.profile.name || 'Você')
    .replace(/\{ano\}/gi, String(d.profile.year));
}

export const fmt = (n: number) => new Intl.NumberFormat('pt-BR').format(Math.round(n || 0));
