<div align="center">
  <img src="docs/logo-banner.svg" alt="Clothes Shop Frontend" width="560" />

  <p><strong>Modern Fashion E-Commerce Web Application & Admin Dashboard built with React 19, Vite 8, Tailwind CSS 4, and Ant Design.</strong></p>

  <p>
    <a href="https://github.com/NHTK412/Clothes_Shop_Web_FE/actions/workflows/ci.yml">
      <img src="https://img.shields.io/github/actions/workflow/status/NHTK412/Clothes_Shop_Web_FE/ci.yml?branch=master&label=CI&style=flat-square" alt="CI Status" />
    </a>
    <img src="https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black" alt="React 19" />
    <img src="https://img.shields.io/badge/Vite-8-646CFF?style=flat-square&logo=vite&logoColor=white" alt="Vite 8" />
    <img src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white" alt="Tailwind CSS 4" />
    <img src="https://img.shields.io/badge/Ant_Design-6-0170FE?style=flat-square&logo=antdesign&logoColor=white" alt="Ant Design 6" />
    <a href="LICENSE">
      <img src="https://img.shields.io/badge/License-MIT-003EC7?style=flat-square" alt="MIT License" />
    </a>
  </p>

  <p>
    <a href="#-preview">Preview</a> •
    <a href="#-key-features">Features</a> •
    <a href="#-quick-start">Quick Start</a> •
    <a href="#-routes-overview">Routes</a> •
    <a href="https://github.com/NHTK412/Clothes_Shop_Web">Backend API Repository →</a>
  </p>
</div>

---

## Preview

> **Live Demo**: _Coming soon — deploy-ready SPA compatible with Vercel, Netlify, or Nginx._

<div align="center">
  <img src="docs/screenshots/home.png" alt="Clothes Shop Storefront Homepage" width="900" />
</div>

## Overview

**Clothes Shop Frontend** is a responsive single-page e-commerce application providing both a **Customer Storefront** and an **Admin Management Portal**. It integrates with the [Clothes Shop Laravel 13 REST API](https://github.com/NHTK412/Clothes_Shop_Web) for JWT authentication, Firebase Google OAuth2 sign-in, real-time cart & checkout (COD & VNPAY), GHN shipping tracking, and store administration.

## Key Features

### Customer Storefront
- **Authentication**: Email/password sign-in, registration, password recovery, and Google OAuth2 via Firebase Authentication.
- **Product Discovery**: Responsive hero banner slider, category browsing, keyword search, price range & attribute variant filtering (size, color), and discounted price sorting.
- **Shopping Experience**: Variant selection, wishlist/favorites, persistent cart with live badge updates, and promo/voucher application at checkout.
- **Checkout & Orders**: Multiple shipping addresses, real-time GHN shipping fee calculation, COD & VNPAY payment flows, order tracking, order cancellation, and verified product reviews.

### Admin Dashboard
- **Analytics**: Storefront overview dashboard with revenue and order metrics.
- **Catalog & Inventory**: Manage products, multi-attribute variants, categories, and attribute types/values with Cloudinary image upload.
- **Sales & Operations**: Order management with unified status badges, customer directory, scheduled promotions, and voucher management.
- **Responsive Shell**: Adaptive desktop, tablet, and mobile layouts with role-based route guards.

## Tech Stack

| Category | Technology |
| --- | --- |
| **Core** | React 19, Vite 8, React Router 7 |
| **Styling & UI** | Tailwind CSS 4, Ant Design 6, Lucide React, Iconify, Material Symbols |
| **Networking & Auth** | Axios (JWT Bearer interceptor), `js-cookie`, Firebase Authentication |
| **UX & Feedback** | React Toastify |
| **Quality & CI** | ESLint 10, GitHub Actions CI |

## Quick Start

### Prerequisites
- Node.js `20.19+` or `22.12+`
- npm
- Running instance of [Clothes Shop Backend API](https://github.com/NHTK412/Clothes_Shop_Web)
- Firebase project (optional, required for Google OAuth2 login)

### Installation

```bash
# 1. Clone the repository
git clone https://github.com/NHTK412/Clothes_Shop_Web_FE.git
cd Clothes_Shop_Web_FE

# 2. Install dependencies
npm install

# 3. Configure environment variables
cp .env.example .env
```

Update `.env` with your local API URL and Firebase Web App credentials:

```env
VITE_BACKEND_URL=http://127.0.0.1:8000/api

VITE_FIREBASE_API_KEY=your_firebase_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=your_messaging_sender_id
VITE_FIREBASE_APP_ID=your_firebase_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id
```

> **Note**: Variables prefixed with `VITE_` are bundled into client-side assets. Never place backend secrets or private keys here.

### Run Locally

```bash
npm run dev
```

Open `http://localhost:5173` in your browser.

### Running with Docker

```bash
docker compose up --build
```

The production SPA is built with Vite and served via Nginx with security headers (`X-Frame-Options`, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`), gzip compression, and SPA fallback routing on `http://localhost:5173`.

## Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite development server with HMR |
| `npm run build` | Build optimized production bundle into `dist/` |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Run ESLint across the codebase |

## Routes Overview

| Area | Routes |
| --- | --- |
| **Storefront** | `/`, `/products`, `/products/:id`, `/categories`, `/cart`, `/checkout`, `/orders`, `/orders/:id`, `/favorites`, `/profile` |
| **Authentication** | `/login`, `/register`, `/forgot-password`, `/reset-password` |
| **Admin Portal** | `/admin`, `/admin/products`, `/admin/categories`, `/admin/attributes`, `/admin/orders`, `/admin/customers`, `/admin/promotions`, `/admin/vouchers`, `/admin/settings` |

### Unified Order Statuses
The frontend aligns directly with the backend order state machine:
`PENDING_PAYMENT` → `CONFIRMED` → `SHIPPING` → `COMPLETED` (or `CANCELLED` / `RETURNED`).

## Project Structure

```text
public/
├── favicon.svg              # Vector brand favicon
└── logo.svg                 # Brand mark used in storefront & admin shell
src/
├── components/
│   ├── admin/               # Admin sidebar, header, tables, charts, modals
│   └── client/              # Storefront header, footer, address modal
├── configs/                 # Axios JWT instance & Firebase config
├── constants/               # Shared constants & status maps
├── layouts/                 # ClientLayout & AdminLayout shells
├── pages/
│   ├── admin/               # Admin dashboard & management views
│   ├── auth/                # Login, register, password recovery
│   └── customer/            # Storefront, catalog, cart, checkout, orders
├── router/                  # Role-based route guards (Public, Customer, Admin)
├── services/                # REST API client modules
├── index.css                # Tailwind v4 design tokens & responsive rules
└── main.jsx                 # Application entry point
```

## Production Deployment

```bash
npm run build
```

Deploy the `dist/` directory to Vercel, Netlify, or any static host with:
1. Production `VITE_*` environment variables configured at build time.
2. SPA fallback routing to `index.html`.
3. CORS enabled on the backend API for your frontend domain.
4. Authorized domain added in Firebase Authentication (if using Google sign-in).

## License

Distributed under the [MIT License](LICENSE).
