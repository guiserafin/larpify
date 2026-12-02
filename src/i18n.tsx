import { createContext, useContext } from 'react';
import type { SlideId } from './types';

export type Lang = 'pt' | 'en';
export const LANGS: { id: Lang; label: string; name: string }[] = [
  { id: 'pt', label: 'PT', name: 'Português' },
  { id: 'en', label: 'EN', name: 'English' },
];

const LANG_KEY = 'larpify:lang';

/** Saved choice, else the first device language we support, else English. */
export function detectLang(): Lang {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'pt' || saved === 'en') return saved;
  } catch {
    /* storage blocked: fall through to the device language */
  }
  const prefs = navigator.languages?.length ? navigator.languages : [navigator.language];
  for (const l of prefs) {
    const base = (l || '').toLowerCase().split('-')[0];
    if (base === 'pt' || base === 'en') return base;
  }
  return 'en';
}

export function saveLang(lang: Lang) {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    /* ignore */
  }
}

const pt = {
  locale: 'pt-BR',
  appTitle: 'Larpify — seu ano em música, do jeito que você quiser',
  tagline: 'retrospectiva musical do jeito que você quiser',
  language: 'Idioma',
  coffeeShort: 'Me paga um café',
  coffeeTitle: 'Apoie o Larpify no Buy Me a Coffee',
  coffee: {
    story: {
      title: 'Curtiu sua retrospectiva?',
      text: 'O Larpify é gratuito e feito por uma pessoa só. Se ele te divertiu, que tal me pagar um café?',
    },
    download: {
      title: 'Seu card tá pronto!',
      text: 'Bora postar! E se o Larpify te ajudou, você pode me apoiar com um café. Ajuda muito a manter o projeto no ar.',
    },
    later: 'Agora não',
  },
  close: 'Fechar',
  prev: 'Anterior',
  next: 'Próximo',
  reset: 'Resetar',
  resetConfirm: 'Voltar tudo para os dados de exemplo?',
  watch: '▶ Assistir',
  downloadAll: '↓ Baixar todos',
  saveThis: '↓ Salvar este',
  generating: 'Gerando…',
  generatingShort: 'gerando…',
  png: '↓ PNG',
  story: 'Story',
  storyAria: 'Compartilhar no story do Instagram',
  storyDesktop: 'Pra postar direto no story, abra o Larpify no celular. Baixei a imagem pra você subir no Instagram.',
  tabEdit: 'Editar',
  tabView: (n: number) => `Ver slides (${n})`,
  saveWarn: 'As imagens ficaram grandes demais pra salvar no navegador. Seus dados continuam aqui, mas podem se perder se você recarregar a página.',
  disclaimer:
    'Larpify é um projeto de fã para brincar, sem afiliação com nenhuma plataforma de streaming. Os números são só o que você digitar. Nomes e capas sugeridos na busca vêm das APIs do Spotify e do Deezer.',
  allOff: 'Todos os slides estão desligados. Ligue algum no editor.',
  exportFailed: 'Não consegui gerar a imagem. Tenta de novo?',
  shareTitle: 'Meu Larpify',
  slideLabels: {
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
  } as Record<SlideId, string>,
  editor: {
    you: 'Você',
    yourName: 'Seu nome',
    year: 'Ano',
    footer: 'Rodapé dos cards',
    footerHint: 'Aparece embaixo de todos os cards. Deixe vazio para esconder.',
    tip: ['Dica: use ', ' e ', ' em qualquer texto.'],
    tokName: '{nome}',
    tokYear: '{ano}',
    tokStyles: '{estilos}',
    title: 'Título',
    dateTime: 'Data e hora',
    minutes: 'Minutos ouvidos',
    extra: 'Frase extra (opcional)',
    peakDay: 'Dia mais intenso (opcional)',
    peakMinutes: 'Minutos nesse dia',
    age: 'Idade musical',
    lastYear: 'Ano passado',
    ageHint: 'A frase “São X anos a mais que no ano passado” é calculada sozinha.',
    status: 'Status',
    styles: 'Estilos musicais ouvidos',
    description: 'Descrição',
    stylesHint: (tok: string) => `Use ${tok} para inserir o número em destaque.`,
    topSongHint: 'Usa a música nº 1 da lista de “Músicas mais ouvidas” (nome, capa e reproduções).',
    plays: 'Reproduções',
    topArtistHint: 'Usa o artista nº 1 da lista de “Top 5 artistas” (nome, foto, top fã % e fã global #).',
    brand: 'Marca da lateral',
    brandHint: 'O ano é adicionado logo depois, em negrito.',
    spine: 'Texto da lateral',
    spineHint: 'Use {n} para a posição do artista.',
    grayscale: 'Fotos em preto e branco',
    tied: 'Selo “Empate”',
    artistsLabel: 'Rótulo dos artistas',
    songsLabel: 'Rótulo das músicas',
    summaryHint: 'O resumo junta artistas, músicas, minutos e gênero favorito dos outros slides.',
    cover: 'Capa',
    photo: 'Foto',
    remove: 'remover',
    up: 'Subir',
    down: 'Descer',
    showSlide: 'Mostrar este slide',
    trackTitle: 'Título (busque no Spotify)',
    trackArtist: 'Artista (busque no Spotify)',
    artistName: 'Nome (busque no Spotify)',
    topFan: 'Top fã %',
    globalFan: 'Fã global #',
    badImage: 'Não consegui ler essa imagem.',
  },
  search: {
    empty: { artist: 'Nenhum artista encontrado', album: 'Nenhum álbum encontrado', track: 'Nenhuma música encontrada' },
    notConfigured: 'Busca indisponível neste site.',
    rateLimited: 'Muitas buscas seguidas. Tenta de novo em alguns segundos.',
    error: 'Não consegui buscar agora.',
    from: (s: string) => `Resultados do ${s}`,
  },
  card: {
    you: 'Você',
    artist: 'Artista',
    trackBy: (title: string, artist: string) => `${title} de ${artist}`,
    ageLine: (diff: number) => {
      if (diff === 0) return 'Igual ao ano passado.';
      const abs = Math.abs(diff);
      return `São ${abs} ${abs === 1 ? 'ano' : 'anos'} a ${diff > 0 ? 'mais' : 'menos'} que no ano passado.`;
    },
    totalPlays: 'Total de reproduções',
    topFan: 'Top fã %',
    globalFan: 'Fã global #',
    tied: 'Empate',
    minutes: 'Minutos ouvidos',
    genre: 'Gênero favorito',
  },
  /** Sample content; texts still equal to these get swapped when the language changes. */
  data: {
    introHeadline: 'Minha primeira música de {ano}',
    introDate: '1 de janeiro às 00:04',
    minutes: 'Meus minutos ouvidos',
    age: 'Minha idade musical',
    genres: 'Meus gêneros mais ouvidos',
    genreItems: ['Indie brasileiro', 'Bedroom pop', 'Pagode baiano', 'Synthwave', 'MPB lo-fi'],
    status: 'Meu status musical',
    topSong: 'Minha música mais ouvida',
    topSongs: 'Minhas músicas mais ouvidas',
    topArtist: 'Artista que mais ouvi',
    brand: 'Retrospectiva',
    spine: '{n}º artista que você mais ouviu',
    topArtists: 'Artistas que mais ouvi',
    artistsLabel: 'Artistas que mais ouvi',
    songsLabel: 'Músicas mais ouvidas',
    statusPresets: [
      { title: 'O Explorador', description: 'Você não fica parado: este ano passeou por {estilos} estilos musicais.' },
      { title: 'O Fiel', description: 'Quando você gosta, você gosta. Mesmo com {estilos} estilos no radar, seus favoritos ouviram tudo de você.' },
      { title: 'O Maratonista', description: 'Fones no ouvido do café da manhã até a última notificação.' },
      { title: 'O Camaleão', description: 'Cada estação, uma versão sua: {estilos} estilos musicais no total.' },
      { title: 'O Nostálgico', description: 'Você vive no presente, mas o seu coração mora em outra década.' },
      { title: 'O Pioneiro', description: 'Você ouviu antes de virar hit. E fez questão de contar pra todo mundo.' },
    ],
  },
};

export type Strings = typeof pt;

const en: Strings = {
  locale: 'en-US',
  appTitle: 'Larpify — your year in music, your way',
  tagline: 'your music year in review, your way',
  language: 'Language',
  coffeeShort: 'Buy me a coffee',
  coffeeTitle: 'Support Larpify on Buy Me a Coffee',
  coffee: {
    story: {
      title: 'Enjoyed your recap?',
      text: 'Larpify is free and made by just one person. If it made you smile, how about buying me a coffee?',
    },
    download: {
      title: 'Your card is ready!',
      text: 'Go post it! And if Larpify helped you out, you can support it with a coffee. It really helps keep the project running.',
    },
    later: 'Not now',
  },
  close: 'Close',
  prev: 'Previous',
  next: 'Next',
  reset: 'Reset',
  resetConfirm: 'Reset everything back to the sample data?',
  watch: '▶ Watch',
  downloadAll: '↓ Download all',
  saveThis: '↓ Save this one',
  generating: 'Generating…',
  generatingShort: 'generating…',
  png: '↓ PNG',
  story: 'Story',
  storyAria: 'Share to your Instagram story',
  storyDesktop: "To post straight to your story, open Larpify on your phone. I downloaded the image so you can upload it to Instagram.",
  tabEdit: 'Edit',
  tabView: (n: number) => `View slides (${n})`,
  saveWarn: "The images got too big to save in your browser. Your data is still here, but it may be lost if you reload the page.",
  disclaimer:
    'Larpify is a just-for-fun fan project, not affiliated with any streaming platform. The numbers are whatever you type. Names and covers suggested in search come from the Spotify and Deezer APIs.',
  allOff: 'All slides are turned off. Turn one on in the editor.',
  exportFailed: "Couldn't generate the image. Try again?",
  shareTitle: 'My Larpify',
  slideLabels: {
    introTrack: 'First song of the year',
    minutes: 'Minutes listened',
    age: 'Listening age',
    genres: 'Top genres',
    status: 'Music status',
    topSong: 'Top song',
    topSongs: 'Top songs',
    topArtist: 'Top artist',
    topArtists: 'Top 5 artists',
    summary: 'Summary',
  },
  editor: {
    you: 'You',
    yourName: 'Your name',
    year: 'Year',
    footer: 'Card footer',
    footerHint: 'Shown at the bottom of every card. Leave empty to hide it.',
    tip: ['Tip: use ', ' and ', ' in any text.'],
    tokName: '{name}',
    tokYear: '{year}',
    tokStyles: '{styles}',
    title: 'Title',
    dateTime: 'Date and time',
    minutes: 'Minutes listened',
    extra: 'Extra line (optional)',
    peakDay: 'Busiest day (optional)',
    peakMinutes: 'Minutes that day',
    age: 'Listening age',
    lastYear: 'Last year',
    ageHint: 'The “X years older than last year” line is worked out for you.',
    status: 'Status',
    styles: 'Music styles listened to',
    description: 'Description',
    stylesHint: (tok: string) => `Use ${tok} to insert the highlighted number.`,
    topSongHint: 'Uses song #1 from “Top songs” (title, cover and plays).',
    plays: 'Plays',
    topArtistHint: 'Uses artist #1 from “Top 5 artists” (name, photo, top fan % and global fan #).',
    brand: 'Side label',
    brandHint: 'The year is added right after it, in bold.',
    spine: 'Side text',
    spineHint: 'Use {n} for the artist’s position.',
    grayscale: 'Black and white photos',
    tied: '“Tied” badge',
    artistsLabel: 'Artists label',
    songsLabel: 'Songs label',
    summaryHint: 'The summary pulls artists, songs, minutes and top genre from the other slides.',
    cover: 'Cover',
    photo: 'Photo',
    remove: 'remove',
    up: 'Move up',
    down: 'Move down',
    showSlide: 'Show this slide',
    trackTitle: 'Title (search Spotify)',
    trackArtist: 'Artist (search Spotify)',
    artistName: 'Name (search Spotify)',
    topFan: 'Top fan %',
    globalFan: 'Global fan #',
    badImage: "Couldn't read that image.",
  },
  search: {
    empty: { artist: 'No artists found', album: 'No albums found', track: 'No songs found' },
    notConfigured: 'Search is unavailable on this site.',
    rateLimited: 'Too many searches in a row. Try again in a few seconds.',
    error: "Couldn't search right now.",
    from: (s: string) => `Results from ${s}`,
  },
  card: {
    you: 'You',
    artist: 'Artist',
    trackBy: (title: string, artist: string) => `${title} by ${artist}`,
    ageLine: (diff: number) => {
      if (diff === 0) return 'Same as last year.';
      const abs = Math.abs(diff);
      return `That’s ${abs} ${abs === 1 ? 'year' : 'years'} ${diff > 0 ? 'older' : 'younger'} than last year.`;
    },
    totalPlays: 'Total plays',
    topFan: 'Top fan %',
    globalFan: 'Global fan #',
    tied: 'Tied',
    minutes: 'Minutes listened',
    genre: 'Top genre',
  },
  data: {
    introHeadline: 'My first song of {year}',
    introDate: 'January 1 at 00:04',
    minutes: 'My minutes listened',
    age: 'My listening age',
    genres: 'My top genres',
    genreItems: ['Brazilian indie', 'Bedroom pop', 'Pagode baiano', 'Synthwave', 'Lo-fi MPB'],
    status: 'My music status',
    topSong: 'My most played song',
    topSongs: 'My most played songs',
    topArtist: 'My most played artist',
    brand: 'Retrospective',
    spine: 'Your #{n} most played artist',
    topArtists: 'My most played artists',
    artistsLabel: 'Top artists',
    songsLabel: 'Top songs',
    statusPresets: [
      { title: 'The Explorer', description: 'You never sit still: this year you wandered through {styles} music styles.' },
      { title: 'The Loyal One', description: 'When you like something, you mean it. Even with {styles} styles on the radar, your favorites got all of you.' },
      { title: 'The Marathoner', description: 'Headphones on from breakfast to the last notification of the day.' },
      { title: 'The Chameleon', description: 'A new you every season: {styles} music styles in total.' },
      { title: 'The Nostalgic', description: 'You live in the present, but your heart lives in another decade.' },
      { title: 'The Pioneer', description: 'You heard it before it was a hit. And made sure everyone knew.' },
    ],
  },
};

export const STRINGS: Record<Lang, Strings> = { pt, en };

export const I18n = createContext<{ lang: Lang; t: Strings }>({ lang: 'pt', t: pt });
export const useI18n = () => useContext(I18n);
