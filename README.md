# CVbuild.ai

AI Resume Builder & Deterministic ATS Checker (Version 1.0).

## Features
- **Custom Authentication:** Email/password registration and login with PBKDF2-SHA512 (`210,000` iterations, random 16-byte salt), HMAC-SHA256 HTTP-only cookie sessions, and middleware route protection.
- **Dashboard & Trash:** Grid/list resume cards with thumbnails, search, template filter, sorting, stats, rename, duplicate, soft-delete trash, restore, permanent delete confirmation, and empty trash.
- **Split-Screen Resume Editor:** All 10 PRD sections (Personal info, Summary, Experience, Education, Projects, Skills, Certifications, Achievements, Positions of responsibility, Languages) with instant live A4 preview and 1-second debounced autosave.
- **4 Switchable Templates:** ATS-Friendly, Modern Professional, Minimal Classic, and Executive Dark — sharing one data model so switching never loses content.
- **PDF Export & Sharing:** Selectable-text A4 PDF export via browser `@media print`, zoom controls (`50%`, `75%`, `100%`, `Fit`), theme color swatches, and opt-in public share links (`/preview/[documentId]`).
- **Deterministic ATS Checker:** Upload PDF/DOCX (max 5 MB via `unpdf` & `mammoth`), autofill detected info, run 6-metric deterministic scoring with alias normalization, save/view/delete/download reports, compare two resumes side-by-side, and import uploads directly into the editor.
- **Gemini AI + Offline Fallback:** Server-side `@google/genai` integration for improving Summary/Experience/Projects and generating job descriptions — with transparent rule-based fallback when `GEMINI_API_KEY` is missing or unavailable.

## Tech Stack
- Next.js App Router (TypeScript strict mode)
- Tailwind CSS v4 & Lucide icons
- SQLite via LibSQL (`@libsql/client`) and Drizzle ORM
- Hono API inside Next.js route handlers
- TanStack React Query, React Hook Form, Zod
- `@google/genai`, `unpdf`, `mammoth`

## Local Setup

1. Install dependencies:
   ```bash
   npm install
   ```
2. Copy `.env.example` to `.env.local` and set a strong `SESSION_SECRET`:
   ```env
   DATABASE_URL=file:local.db
   SESSION_SECRET=your-long-random-secret
   GEMINI_API_KEY=
   GEMINI_MODEL=gemini-2.5-flash
   ```
3. Push the 12-table database schema:
   ```bash
   npm run db:push
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Scripts
- `npm run dev` — Start development server
- `npm run build` — Production build
- `npm run start` — Start production server
- `npm run typecheck` — Run TypeScript type checking
- `npm run lint` — Run ESLint
- `npm test` — Run deterministic ATS scorer unit tests
- `npm run db:push` — Push Drizzle schema to SQLite/LibSQL

## Deployment Note
A local SQLite file (`file:local.db`) does not persist on serverless hosts such as Vercel. For production serverless deployment, use a hosted LibSQL database (such as Turso) via `DATABASE_URL`.
