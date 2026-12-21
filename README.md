<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="docs/logo-dark.svg" />
    <source media="(prefers-color-scheme: light)" srcset="public/logo.svg" />
    <img src="public/logo.svg" alt="Clothes Shop" width="76" />
  </picture>
</p>

<h3 align="center">Clothes Shop</h3>

<p align="center">
  Storefront and admin dashboard for Clothes Shop.
  <br />
  <a href="https://github.com/NHTK412/Clothes_Shop_Web">Backend API Repository &raquo;</a>
</p>

<p align="center">
  <a href="#getting-started">Getting Started</a> &middot;
  <a href="#tech-stack">Tech Stack</a> &middot;
  <a href="#repository-structure">Structure</a> &middot;
  <a href="#screenshots">Screenshots</a> &middot;
  <a href="#deployment">Deployment</a> &middot;
  <a href="README-VIE.md">Tiếng Việt</a>
</p>

<p align="center">
  <a href="https://github.com/NHTK412/Clothes_Shop_Web_FE/actions/workflows/ci.yml">
    <img src="https://img.shields.io/github/actions/workflow/status/NHTK412/Clothes_Shop_Web_FE/ci.yml?branch=master&label=CI&style=flat-square" alt="CI" />
  </a>
  <img src="https://img.shields.io/badge/React-19-0F172A?style=flat-square" alt="React 19" />
  <a href="LICENSE">
    <img src="https://img.shields.io/badge/license-MIT-0F172A?style=flat-square" alt="MIT License" />
  </a>
</p>

## Introduction

Single-page storefront and back-office UI built for the [Clothes Shop Laravel API](https://github.com/NHTK412/Clothes_Shop_Web). Covers product discovery with variant/attribute filtering, cart and voucher checkout (COD & VNPAY), GHN order tracking, Google OAuth2 sign-in, and role-gated store management under `/admin`.

## Tech Stack

- [React 19](https://react.dev) – UI library
- [Vite 8](https://vite.dev) – dev server and bundler
- [React Router 7](https://reactrouter.com) – client routing and role guards
- [Tailwind CSS 4](https://tailwindcss.com) – design tokens and responsive layout
- [Ant Design 6](https://ant.design) – admin tables, modals, and form controls
- [Axios](https://axios-http.com) – API client with JWT Bearer interceptor
- [Firebase Auth](https://firebase.google.com/docs/auth) – Google OAuth2 popup flow (`id_token` verified on backend)

## Getting Started

### Prerequisites

- Node.js `20.19+` or `22.12+`
- Running instance of [Clothes Shop API](https://github.com/NHTK412/Clothes_Shop_Web)

### Local Development

```bash
npm install
cp .env.example .env
npm run dev
```

Open `http://localhost:5173`.

Configure `.env` with your backend URL (Firebase keys are only needed if using Google sign-in):

```env
VITE_BACKEND_URL=http://127.0.0.1:8000/api
VITE_FIREBASE_API_KEY=
VITE_FIREBASE_AUTH_DOMAIN=
VITE_FIREBASE_PROJECT_ID=
VITE_FIREBASE_APP_ID=
```

### With Docker

```bash
docker compose up --build
```

Builds the production bundle in a Node 22 stage and serves `dist/` via Nginx on `http://localhost:5173` with SPA fallback routing, gzip, and security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`).

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start Vite dev server with HMR |
| `npm run build` | Build production assets into `dist/` |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint across `src/` |

## Repository Structure

| Path | Contents |
| --- | --- |
| `public/` | `logo.svg` (freestanding CS monogram) and `favicon.svg` |
| `src/components/client` | Storefront header, footer, and address modal |
| `src/components/admin` | Admin sidebar, metrics, charts, product/order tables, modals |
| `src/configs` | Axios JWT instance and Firebase initialization |
| `src/layouts` | `ClientLayout` and responsive `AdminLayout` shells |
| `src/pages/customer` | Home, catalog, product detail, cart, checkout, orders, wishlist, profile |
| `src/pages/admin` | Dashboard, products, categories, attributes, orders, customers, promotions, vouchers |
| `src/pages/auth` | Login, register, forgot/reset password |
| `src/router` | `PublicRouter`, `CustomerRouter`, and `AdminRouter` route guards |
| `src/services` | REST client modules mapped to backend endpoints |

## Screenshots

| Storefront Home | Product Catalog & Filters |
| :---: | :---: |
| <img src="docs/screenshots/home.png" alt="Storefront Home" width="100%" /> | <img src="docs/screenshots/products.png" alt="Product Catalog" width="100%" /> |
| **Product Detail & Variants** | **Admin Product Management** |
| <img src="docs/screenshots/product-detail.png" alt="Product Detail" width="100%" /> | <img src="docs/screenshots/admin.png" alt="Admin Product Management" width="100%" /> |

## Deployment

```bash
npm run build
```

Deploy `dist/` to Vercel, Netlify, or Nginx with:

1. `VITE_BACKEND_URL` set at build time (Vite inlines `VITE_*` variables into the bundle).
2. SPA fallback rewriting all unknown routes to `index.html`.
3. Backend CORS configured for the frontend origin, plus the origin added to Firebase Authorized Domains if using Google login.

## License

[MIT](LICENSE)
