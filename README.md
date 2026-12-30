<div align="center">

# CVbuild.ai

**Build an ATS-ready resume with a live A4 preview, selectable-text PDF export, private sharing links, and deterministic ATS scoring.**

![Next.js](https://img.shields.io/badge/Next.js-15-000000?style=flat-square&logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-v4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![SQLite](https://img.shields.io/badge/LibSQL-Drizzle_ORM-C5F74F?style=flat-square&logo=sqlite&logoColor=black)
![Hono](https://img.shields.io/badge/API-Hono-E36002?style=flat-square&logo=hono&logoColor=white)
![Gemini](https://img.shields.io/badge/AI-Gemini_%2B_Fallback-4285F4?style=flat-square&logo=google&logoColor=white)

[Quick Start](#-quick-start) · [Features](#-features) · [Architecture](#-architecture) · [ATS Scoring](#-deterministic-ats-scoring) · [API Reference](#-api-reference)

</div>

---

## Why CVbuild.ai?

- **Fast to finish:** Go from registration to a downloaded A4 resume in under 10 minutes.
- **Local-first & offline-ready:** Every feature except live AI generation works without internet using local SQLite (`local.db`) and a system font stack.
- **True ATS-friendly PDFs:** Exports selectable-text A4 PDFs via browser `@media print` instead of image-only canvas snapshots.
- **Trustworthy ATS scores:** Scoring is **100% deterministic** — the same resume and job description always produce the exact same 6 scores.
- **Resilient AI:** Powered by Google Gemini (`@google/genai`), with an automatic rule-based fallback when `GEMINI_API_KEY` is missing, offline, or rate-limited.

---

## Features

| Area | What you get |
| :--- | :--- |
| **Authentication** | Register/login with `PBKDF2-SHA512` (`210,000` iterations, random 16-byte salt), HMAC-SHA256 `httpOnly` cookie sessions (`cvbuild_session`), generic login errors, rate limiting, and Edge middleware protection. |
| **Dashboard & Trash** | Resume cards with live thumbnails (grid/list view), stats (total, completed, drafts, last edited), search, template filter, sort, rename, duplicate, soft-delete trash, restore, permanent delete, and empty trash with confirmations. |
| **Split-Screen Editor** | All **10 resume sections** on the left, live A4 preview on the right (two tabs on mobile). Includes ~1s debounced autosave (`Saving`, `Saved`, `Save failed`), zoom (`50%`, `75%`, `100%`, `Fit`), theme color swatches, and `draft`/`completed` status. |
| **4 Switchable Templates** | **ATS-Friendly**, **Modern Professional**, **Minimal Classic**, and **Executive Dark** — all read the exact same data object so switching never loses content. Empty sections stay hidden. |
| **PDF Export & Sharing** | Print-ready A4 PDFs with selectable text. Public sharing (`/preview/[documentId]`) is **off by default** and can be toggled anytime; private or trashed resumes return **Not found**. |
| **ATS Checker** | Upload PDF/DOCX (max **5 MB**, via `unpdf` & `mammoth`) with scanned-PDF detection, editable autofill, 6-score analysis, matched/missing keywords & skills, saved history, report download, **side-by-side comparison**, and **import to editor**. |
| **AI Writing Assistant** | Improve **Summary**, **Experience bullets**, and **Project descriptions** as Accept/Reject suggestions, plus **Generate Job Description** from a role name. Treats uploaded text strictly as data and never invents facts. |

---

## Resume Templates

All four templates share one `ResumeDocument` schema:

| Template | Style | Best For |
| :--- | :--- | :--- |
| **ATS-Friendly** | Single column, no graphics | Corporate & high-volume ATS roles |
| **Modern Professional** | Dark accent sidebar | Tech, engineering, and design |
| **Minimal Classic** | Clean, simple serif layout | Finance, consulting, and academia |
| **Executive Dark** | High-contrast dark theme | Senior and leadership roles |

---

## Architecture

```mermaid
flowchart LR
    U["Browser / User"] --> MW["middleware.ts\nAuth Gate"]
    MW --> UI["Next.js App Router\nReact Query + RHF + Zod"]
    UI --> AUTH["API: /api/auth-local\nPBKDF2 + HMAC Cookie"]
    UI --> HONO["API: /api/...route\nHono REST API"]
    HONO --> DB[("LibSQL / SQLite\nDrizzle ORM - 12 Tables")]
    HONO --> FILE["file-extractor\nunpdf + mammoth"]
    HONO --> ATS["ats-scorer\nDeterministic Engine"]
    HONO --> AI["ai-service\nGemini + Rule Fallback"]
```

### Routes

| Route | Purpose | Login Required |
| :--- | :--- | :---: |
| `/` | Landing page & overview | No |
| `/register`, `/login` | Account creation & sign-in | No |
| `/dashboard` | Resume library, stats, search, filter, and trash | Yes |
| `/dashboard/document/[id]/edit` | Split-screen 10-section resume editor | Yes |
| `/ats-checker` | Upload, analyze, compare, import, and history | Yes |
| `/preview/[documentId]` | Read-only shared resume preview & PDF download | No (if shared) |

---

## Deterministic ATS Scoring

Each score ranges from **0 to 100**. Stop words and letter case are ignored, and common aliases are normalized (e.g., `JS` ↔ `JavaScript`, `TS` ↔ `TypeScript`, `k8s` ↔ `Kubernetes`, `React.js` ↔ `React`).

| Metric | How it is calculated |
| :--- | :--- |
| **Keyword match** | Percentage of extracted job-description keywords found in the resume |
| **Skills match** | Percentage of required job-description skills detected in the resume |
| **Structure** | Points for contact info, summary, experience/projects, education, and skills headings |
| **Formatting** | Starts at `100`; deducts for unreadable text, short content, very long lines, or multi-column artifacts |
| **JD match** | `50%` skills + `35%` keywords + `15%` job title relevance |
| **Overall quality** | `40%` structure + `30%` formatting + `30%` content (length, action verbs, measurable results) |

---

## Quick Start

### 1. Install dependencies
```bash
npm install
```

### 2. Configure environment variables
Copy `.env.example` to `.env.local`:

```env
DATABASE_URL=file:local.db
SESSION_SECRET=replace-with-a-long-random-secret-string-at-least-32-chars
GEMINI_API_KEY=
GEMINI_MODEL=gemini-2.5-flash
```

| Variable | Required | Description |
| :--- | :---: | :--- |
| `DATABASE_URL` | Yes | `file:local.db` for local SQLite, or a Turso LibSQL URL in production |
| `SESSION_SECRET` | Yes | Secret used to HMAC-SHA256 sign `cvbuild_session` cookies (min 16 chars) |
| `GEMINI_API_KEY` | No | Optional Google Gemini key; omits seamlessly to rule-based fallback |
| `GEMINI_MODEL` | No | Defaults to `gemini-2.5-flash` |

### 3. Push the database schema (creates all 12 tables)
```bash
npm run db:push
```

### 4. Start the app
```bash
npm run dev
```

Open **http://localhost:3000** (and verify the API at **http://localhost:3000/api/health**).

---

## Scripts

| Command | Action |
| :--- | :--- |
| `npm run dev` | Start the Next.js development server |
| `npm run build` | Build the production bundle |
| `npm run start` | Start the production server |
| `npm run typecheck` | Run TypeScript (`strict: true`) check |
| `npm run lint` | Run ESLint across the project |
| `npm test` | Run deterministic ATS scorer unit tests |
| `npm run db:push` | Push the Drizzle schema to SQLite/LibSQL |
| `npm run db:generate` | Generate SQL migration files |
| `npm run db:studio` | Inspect the database in Drizzle Studio |

---

## API Reference

All protected endpoints verify the session cookie and filter by `userId`. Accessing another user's document or report ID returns `404`.

| Endpoint | Method | Purpose |
| :--- | :--- | :--- |
| `/api/health` | `GET` | Health & database connectivity check |
| `/api/auth-local` | `GET` / `POST` | Current user / `register`, `login`, `logout` |
| `/api/document/create` | `POST` | Create a new resume |
| `/api/document/all` | `GET` | List active resumes |
| `/api/document/:id` | `GET` | Fetch one resume with all 10 sections |
| `/api/document/update/:id` | `PATCH` | Update metadata, sections, or sharing toggle |
| `/api/document/delete/:id` | `PATCH` | Move resume to trash |
| `/api/document/restore/:id` | `PATCH` | Restore resume from trash |
| `/api/document/permanent/:id` | `DELETE` | Delete resume & child sections forever |
| `/api/document/trash/all` | `GET` | List trashed resumes |
| `/api/document/empty-trash` | `DELETE` | Permanently empty trash |
| `/api/document/duplicate/:id` | `POST` | Duplicate resume with all 10 sections |
| `/api/public/resume/:id` | `GET` | Fetch publicly shared resume (no login) |
| `/api/ats/upload` | `POST` | Upload PDF/DOCX & extract text + autofill |
| `/api/ats/analyze` | `POST` | Run deterministic scorer & save report |
| `/api/ats/history` | `GET` | List saved ATS reports |
| `/api/ats/history/:id` | `DELETE` | Delete a saved ATS report |
| `/api/ats/improve` | `POST` | AI improvement (Gemini + fallback) |
| `/api/ats/generate-jd` | `POST` | Generate job description from role name |
| `/api/ats/compare` | `POST` | Compare two resumes against a JD |
| `/api/ats/import-to-cvbuild` | `POST` | Create an editable resume from upload |

---

## Project Structure

```text
app/
  (auth)/login, register          # Auth pages (React Hook Form + Zod)
  (home)/dashboard                # Resume library, stats, trash
  (home)/dashboard/document/[id]/edit  # Split-screen resume editor
  (home)/ats-checker              # ATS upload, analysis, compare, history
  (landingPage)/                  # Public landing page
  (public)/preview/[documentId]   # Read-only shared resume preview
  api/auth-local/                 # Auth route handler
  api/[[...route]]/               # Hono API (health, document, public, ats)
components/
  ui/                             # Reusable UI primitives
  ai/                             # Improve with AI suggestion component
  ats/                            # upload, input, results, history, compare
  dashboard/                      # Stats, cards, dashboard client
  editor/                         # Editor client & share dialog
  forms/                          # All 10 resume section forms
  resume-templates/               # All 4 A4 templates + preview dispatcher
features/
  document/                       # Shared types, Zod schemas, DB helpers
  ats/                            # Shared ATS report & extraction types
lib/
  auth/                           # PBKDF2 hashing & HMAC session helpers
  ai-service/                     # Gemini client + rule-based fallback
  ats-scorer/                     # Deterministic scorer + unit tests
  file-extractor/                 # PDF (unpdf) & DOCX (mammoth) extraction
db/
  index.ts                        # LibSQL + Drizzle client
  schema/index.ts                 # All 12 database tables
middleware.ts                     # Route protection for /dashboard & /ats-checker
```

---

## Database Schema (12 Tables)

`users` · `document` · `personal_info` · `experience` · `education` · `skills` · `projects` · `certifications` · `achievements` · `positions` · `languages` · `ats_reports`

All section tables reference `document.documentId` via `docId` with cascading deletes.

---

## Deployment Note

A local SQLite file (`file:local.db`) does **not** persist across ephemeral serverless hosts like Vercel. For serverless production deployments, point `DATABASE_URL` to a hosted LibSQL database such as **Turso**.

---

## License

Built for **CVbuild.ai Version 1.0**.

