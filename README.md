# IT Service Management / HTML

[Leia em português](./README.pt-BR.md)

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE) ![Free](https://img.shields.io/badge/price-free-brightgreen)

An ITSM platform: dashboard (incidents, assets, SLA, changes), asset inventory (CMDB), incidents with SLA, change management (change board with approval), licenses and contracts with expiry dates, and inventory by department.

Everything runs on mock data, so no backend, external API or service is needed.

## Highlights

- 15 HTML pages
- Internationalisation in Portuguese (pt-BR), English and Spanish
- Installable PWA
- Light and dark themes
- Responsive layout from phone to desktop
- Mock data in Portuguese (Brazil), easy to replace with a real API

## Tech stack

- HTML5
- JavaScript
- Tailwind CSS v4
- ApexCharts

## Requirements

- Node.js 20 or newer and npm

## Getting started

```bash
npm install
npm run dev
```

The dev server prints the local URL to open.

Demo account:

- `ti@empresa.com` / `demo123`

## Build for production

```bash
npm run build
```

Writes the production bundle to `dist/`; preview it locally with `npm run preview`. Any static host works; for client-side routes, point unknown paths to `index.html`.
Writes the optimised pages and assets to `dist/`. The HTML files also work when served as-is by any static server.

## Project structure

```
15 HTML pages at the root
assets/
```

## Other stacks

This template also exists in 4 other stacks, with the same screens and visual identity. All of them are free:

- React 19: https://github.com/danilo62x/itsm-react
- Vue 3: https://github.com/danilo62x/itsm-vue3
- Angular 19: https://github.com/danilo62x/itsm-angular
- Laravel 11: https://github.com/danilo62x/itsm-laravel

More free templates (admin dashboards, vertical systems and Flutter apps): https://github.com/danilo62x?tab=repositories

## License

[MIT](./LICENSE), copyright 2026 Danilo Quinelato.
