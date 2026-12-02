# Larpify

Monte sua retrospectiva musical do ano do jeito que você quiser: 13 stories 9:16 editáveis
(músicas, artistas, minutos, gêneros, idade musical, status sonoro, gêmeo sonoro e resumo),
exportados em PNG 1080×1920 ou em um .zip com todos.

Projeto de fã, sem relação com nenhuma plataforma de streaming.

## Rodar localmente

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```

Stack: Vite + React + TypeScript, `html-to-image` para exportar e `jszip` para o pacote.
Os dados ficam só no navegador (localStorage).

## Busca no Spotify

Os campos de música, artista e álbum sugerem resultados da Spotify Web API enquanto você digita
e baixam a capa/foto automaticamente. As chamadas passam por funções serverless em `api/`
(fluxo Client Credentials), então o segredo nunca vai para o navegador.

Configure na Vercel (Settings → Environment Variables):

- `SPOTIFY_CLIENT_ID`
- `SPOTIFY_CLIENT_SECRET`

Crie as credenciais em https://developer.spotify.com/dashboard. Sem elas o app funciona normalmente,
só sem as sugestões.
