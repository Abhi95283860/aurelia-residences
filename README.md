# Aurelia Residences

> *Sculpted Living Above the Skyline* — An interactive 3D luxury real-estate showcase built with Next.js, React Three Fiber, Tailwind CSS, and a Bun + Elysia SMTP backend.

## Overview & Features

- **Interactive 3D Architectural Hero**: Full-screen procedural twin-tower complex (`Tower A` & `Tower B`) seated on a landscaped podium with a sky-lobby atrium, glowing infinity pool, pathways, low-poly greenery, and damped `OrbitControls`.
- **Day / Sunset / Night Lighting**: Real-time 3-way lighting switcher adjusting sky backdrop, solar angle, ambient fill, and facade interior glow.
- **Synchronized 12-Level Floor Picker**: Bidirectional hover and click highlighting between the glassmorphic level list and the 3D tower meshes (`Level 1` through `Level 12 — Penthouse`), using native WebGL `<Billboard>` + `<Text>` markers.
- **Interactive Top-Down Floor View**: Architectural SVG floor plate per level displaying the central lift core, compass orientation, and color-coded available vs. reserved apartments.
- **Detailed Apartment Blueprint**: High-contrast architectural CAD-style SVG floor plan with structural walls, doorway swing arcs, curtain-wall glazing, balcony hatching, room dimensions, and specifications panel.
- **360° Interactive Room Tour**: Equirectangular spherical panorama viewer for *Living + Kitchen* and *Master Bedroom* with Street View-style drag rotation, room switcher tabs, and interactive architectural hotspots.
- **Private Viewing Booking (Bun + Elysia + Nodemailer)**: Validated `/api/book-viewing` API endpoint sending formatted HTML inquiry notifications to the sales concierge and automated confirmation emails to visitors.

---

## Monorepo Structure

```text
aurelia-residences/
├── frontend/          # Next.js 16 (App Router, TypeScript, Tailwind CSS, R3F)
├── backend/           # Bun + Elysia API & Nodemailer SMTP service
├── ASSETS.md          # Detailed asset provenance and licensing log
├── README.md
└── .gitignore         # Ignores node_modules, .env, .env.local, and .next
```

---

## Local Setup

### 1. Backend (`/backend`)

Requires [Bun](https://bun.sh) (`1.x+`).

```bash
cd backend
bun install
cp .env.example .env
# Edit backend/.env with your SMTP credentials
bun run src/index.ts
```

The API server listens on `http://0.0.0.0:4000` (or `PORT` from `.env`) and exposes `GET /health` and `POST /api/book-viewing`.

### 2. Frontend (`/frontend`)

Requires Node.js `20+` and `npm`.

```bash
cd frontend
npm install
cp .env.example .env.local
# Confirm NEXT_PUBLIC_API_URL points to http://localhost:4000
npm run dev
```

Open `http://localhost:3000` in your browser.

---

## Environment Variables

### Frontend (`frontend/.env.example`)

| Variable | Description | Example |
| --- | --- | --- |
| `NEXT_PUBLIC_API_URL` | Base URL of the Bun + Elysia backend API | `http://localhost:4000` |

### Backend (`backend/.env.example`)

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port the Elysia HTTP server binds to (`0.0.0.0`) | `4000` |
| `SMTP_HOST` | Outgoing SMTP server hostname | `smtp.example.com` |
| `SMTP_PORT` | SMTP port (`587` for STARTTLS, `465` for SSL) | `587` |
| `SMTP_USER` | SMTP authentication username / sender address | `your_smtp_user` |
| `SMTP_PASS` | SMTP password or app-specific password | `your_smtp_password` |
| `RECIPIENT_EMAIL` | Sales concierge inbox receiving tour inquiries | `concierge@aureliaresidences.com` |
| `FRONTEND_URL` | Allowed CORS origin for the deployed frontend | `http://localhost:3000` |

> Never commit `.env` or `.env.local` files. Both are excluded by the root `.gitignore`.

---

## Deployment

### Backend on Render

1. Create a new **Web Service** in Render connected to this repository with **Root Directory** set to `backend`.
2. **Build Command**: `bun install`
3. **Start Command**: `bun run src/index.ts`
4. Add all environment variables from `backend/.env.example` in the Render dashboard (set `FRONTEND_URL` to your deployed Vercel URL; Render injects `PORT` automatically and the server binds to `0.0.0.0`).

### Frontend on Vercel

1. Import this repository in Vercel and set **Root Directory** to `frontend`.
2. Framework Preset: **Next.js** (`npm run build`).
3. Add `NEXT_PUBLIC_API_URL` in Vercel Project Environment Variables pointing to your live Render backend URL (e.g. `https://aurelia-api.onrender.com`).
4. Deploy.

---

## Assets & Credits

- **3D Architectural Complex & Floor/Blueprint SVGs**: Procedurally modeled in Three.js / React Three Fiber and custom architectural SVG components.
- **360° Equirectangular Interior Panoramas (CC0 1.0 Public Domain)**:
  - `frontend/public/panoramas/living-kitchen.jpg` — *Kiara Interior* via [Poly Haven](https://polyhaven.com/a/kiara_interior) (`CC0 1.0`)
  - `frontend/public/panoramas/master-bedroom.jpg` — *Hotel Room* via [Poly Haven](https://polyhaven.com/a/hotel_room) (`CC0 1.0`)
  - `frontend/public/panoramas/skyline-balcony.jpg` — *Shanghai Bund* via [Poly Haven](https://polyhaven.com/a/shanghai_bund) (`CC0 1.0`)
- Full asset provenance is also tracked in [ASSETS.md](./ASSETS.md).
