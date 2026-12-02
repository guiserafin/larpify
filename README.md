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
