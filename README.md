# CampusFix — Intelligent Campus Issue Reporting & Resolution System

**Tagline:** *Report. Prioritize. Resolve. Improve.*  
**Category:** Intelligent Campus Operations & Facility Management SaaS  
**Live Deployment:** https://campusfix-diya17.vercel.app/  
**GitHub Repository:** https://github.com/diyaahh-18/campusfix  
**XML Sitemap:** https://campusfix-diya17.vercel.app/sitemap.xml

---

## 1. Problem Statement & Solution Overview

### Real-World Campus Problem
Across university and college campuses, maintenance and safety problems—such as sparking classroom outlets, library pipe leakages, hostel water outages, broken lab equipment, and unlit evening pathways—are often reported informally via chat groups, phone calls, or word of mouth. This leads to lost complaints, delayed action on dangerous hazards, unclear department ownership, and recurring infrastructure blind spots.

### Proposed Solution
**CampusFix** is a role-based campus issue reporting, triage, and resolution platform that:
1. Captures structured complaints (category, building, room, severity, urgency, headcount affected, operational impact, recurrence, immediate safety flag, and validated photo evidence).
2. Scores every complaint (`0–100`) using a deterministic **5-factor Priority Calculation Engine** with an automatic **Human Safety Override** and plain-English reasoning.
3. Recommends and routes complaints to one of **7 specialized campus departments** (`Electrical`, `Plumbing`, `IT`, `Infrastructure`, `Laboratory Maintenance`, `Housekeeping`, `Campus Safety`).
4. Flags potential **duplicate or recurring active issues** in real time before noisy duplicate tickets are created.
5. Tracks every ticket through an auditable lifecycle (`Submitted → Under Review → Assigned → In Progress → Resolved`, plus `Reopened` and `Rejected`) and surfaces building hotspots in live analytics dashboards.

---

## 2. System Architecture

```text
src/
├── components/
│   ├── brutal/         # Neo-Brutalist header/ticker, split-screen triage stage, live priority panel, card deck
│   ├── issue/          # IssueConfirmationCard, IssueActionPanels (role-gated actions with loading states)
│   ├── ErrorBoundary.tsx
│   ├── AppLayout.tsx, IssueFiltersBar.tsx, IssueTimeline.tsx, IssuesTable.tsx, PriorityBreakdownCard.tsx
├── constants/          # Categories, buildings, department SLA targets, scoring weights, workspace accounts
├── context/            # CampusFixContext (session + issue state + async actions)
├── data/               # Deterministic 18-complaint seed dataset computed via calculatePriority()
├── engine/
│   ├── priorityEngine.ts     # Weighted scoring (Safety 35%, People 20%, Urgency 20%, Impact 15%, Recurrence 10%)
│   ├── duplicateDetector.ts  # Category + location + Jaccard keyword overlap detection
│   └── analyticsEngine.ts    # Dynamic KPIs, department workload, daily trends, and recurring hotspots
├── hooks/
│   └── useDebounce.ts        # Debounced search and duplicate-check hooks
├── pages/              # Landing (/), About (/about), Guest/Demo (/demo, /guest, /login), Student (/student),
│                       # Report (/report), My Complaints (/my-complaints), Detail (/issues/:id), Staff (/staff),
│                       # Admin (/admin), Analytics (/analytics - lazy-loaded), Settings (/settings)
├── services/
│   ├── authService.ts        # Email/password Sign In & Sign Up (Supabase Auth or local SHA-256 fallback)
│   └── dataService.ts        # Input/URL validation, RBAC authorization checks, resilient persistence
├── tests/
│   └── campusfix.test.ts     # Automated Vitest suite (unit + integration + security + timeout resilience)
└── utils/
    ├── async.ts              # Hard timeout wrapper (TimeoutError)
    └── formatters.ts         # Input sanitization (XSS/control-char stripping), safe image URL checks, date helpers
supabase/
└── schema.sql          # PostgreSQL relational schema, constraints, indexes, and Row Level Security (RLS)
```

---

## 3. Tech Stack & Google Tools Used

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS 3, React Router 7
- **UI & Visualization:** Lucide React icons, Recharts (lazy-loaded on `/analytics`)
- **Typography & Google Tools:** Google Fonts (`Space Grotesk`, `Syne`, `DM Sans`) and built with **Google Antigravity** (Gemini-assisted engineering & verification)
- **Authentication & Database:** `@supabase/supabase-js` + PostgreSQL schema (`supabase/schema.sql`) with Row Level Security (RLS); automatically falls back to browser `localStorage` persistence when Supabase credentials are not set
- **Testing:** Vitest (`npm test`)
- **Deployment Target:** Vercel (`vercel.json` SPA rewrites)

---

## 4. Intelligent Prioritization Methodology

```text
Priority Score = (Safety × 0.35) + (People Affected × 0.20) + (Urgency × 0.20) + (Operational Impact × 0.15) + (Recurrence × 0.10)
```

- **80–100:** `Critical` (Target SLA: 1–2 hours)
- **60–79:** `High` (Target SLA: within 6 hours)
- **35–59:** `Medium` (Target SLA: 24–48 hours)
- **0–34:** `Low` (Target SLA: 3–5 business days)
- **Safety Override:** Any complaint marked as an immediate threat to human safety is elevated to `Critical` regardless of raw score.

---

## 5. Setup & Environment Instructions

### Prerequisites
- Node.js 18+ (verified on Node v24.18.0) and npm

### Local Setup
```bash
git clone <YOUR_PUBLIC_GITHUB_REPO_URL>
cd campusfix
npm install
cp .env.example .env
npm run dev
```

### Environment Variables (`.env`)
See `.env.example`:
```env
# Optional Supabase Configuration
# Leave blank to run with local browser persistence & local account auth.
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```
Never commit `.env` or private service-role keys. `.gitignore` excludes `.env`, `.env.local`, `.env.*.local`, `node_modules/`, `dist/`, and `*.tsbuildinfo`.

---

## 6. Test Execution & Verification

Run the complete test suite with a single command:
```bash
npm test
```

Full verification commands:
```bash
npm run lint     # Strict TypeScript type-check + ESLint (react-hooks + jsx-a11y)
npm test         # Runs all 22 unit & UI integration tests in Vitest
npm run build    # Type-checks and builds code-split production bundle into dist/
```

---

## 7. Guest / Demo Access & Synthetic Dataset (No Login Required)

CampusFix is designed to work **immediately with zero login or signup wall**:
- **Open Guest & Demo Account Switcher (`/demo`, `/guest`, or `/login`):** 1-click access to **Continue as Guest**, **Student** (`Aarav Mehta`), **Faculty** (`Dr. Priya Nair`), **7 Maintenance Staff** department leads, and **Campus Administrator** (`Vikram Rao`).
- **Direct Open Routes:** `/`, `/about`, `/report`, `/student`, `/staff`, `/admin`, `/analytics`, `/issues/:id`, and `/settings` are directly accessible without mandatory authentication.
- **Synthetic Seed Data (`src/data/seedData.ts`):** Pre-populated with 18 realistic campus complaints across 12 buildings, 7 categories, and all lifecycle statuses—all priority scores and explanations are computed dynamically through `calculatePriority()`. Data persists locally in browser `localStorage` (with optional Supabase PostgreSQL support via `supabase/schema.sql`).

## 8. Security, Reliability & Accessibility Highlights

- **Error Boundary & Async Timeouts:** Global React `ErrorBoundary` catches render failures cleanly; `withTimeout` guards network auth calls against indefinite hangs.
- **Sanitization & Upload Validation:** Strips HTML tags/control chars/`javascript:` schemes (`sanitizeText`), enforces `isSafeImageUrl` (only `data:image/(jpeg|png|webp);base64,...` or `https://`), and limits attachments to `2 MB`.
- **Role-Based Access Control:** Students/Faculty cannot assign departments, override priority, or resolve others' issues; Staff updates are scoped to their department; PostgreSQL `schema.sql` enforces RLS policies.
- **Accessibility:** Semantic `<header>`, `<main>`, `<nav>`, `<aside>`, `<form>`, explicit `<label>` bindings, `role="dialog"` + `Escape` dismissal on modals, `aria-live="polite"` feedback regions, and global `:focus-visible` keyboard outlines.
