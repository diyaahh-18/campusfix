# CampusFix — Intelligent Campus Issue Reporting & Resolution System

**Tagline:** *Report. Prioritize. Resolve. Improve.*  
**Hackathon:** Hack2skill (H2S) — Campus & Industries | Build Smarter Ecosystems  
**Selected Vertical:** Campus

---

## 1. Project Overview

**CampusFix** is a role-based campus maintenance and issue-resolution web platform connecting students, faculty, maintenance staff, and campus administrators. Rather than storing complaints in a flat FIFO list, CampusFix evaluates every submission through a transparent, deterministic **5-factor Priority Calculation Engine**, automatically recommends the responsible maintenance department, detects potential duplicate or recurring issues, and tracks resolution through an auditable lifecycle.

## 2. Real-World Problem Identified

Across university and college campuses, maintenance and infrastructure problems (sparking electrical sockets, water leakages, lab equipment failures, internet outages, unsafe walkways) are commonly reported informally via WhatsApp messages, phone calls, or verbal remarks. This leads to:

- Lost or forgotten complaints with zero accountability.
- Urgent safety hazards waiting behind minor cosmetic requests.
- Unclear department ownership and slow triage.
- Repeated infrastructure failures going unnoticed due to lack of historical analytics.

## 3. Target Audience

- **Students & Faculty:** Report issues with structured context, preview calculated priority, avoid duplicate tickets, and track live status updates.
- **Maintenance Staff:** Work from department-scoped queues ranked by priority score and response SLA, and log resolution notes.
- **Campus Administrators:** Monitor campus-wide operational KPIs, assign/reassign technicians, override priorities with audit justification, and inspect recurring building hotspots.

## 4. Problem Statement & Proposed Solution

**Problem Statement:** How might we eliminate lost campus maintenance complaints and reduce resolution turnaround by replacing informal reporting channels with an intelligent, accountable triage and tracking platform?

**Proposed Solution:** CampusFix centralizes reporting, scores urgency and risk objectively using a weighted scoring model with a human-safety override, routes complaints to one of seven specialized campus departments, and provides live analytics for proactive campus operations.

## 5. Main Features

- **Context-Rich Issue Reporting:** Validated reporting form with category, building/room, severity, urgency, estimated people affected, operational impact, recurrence, immediate safety threat flag, and optional image upload (JPG/PNG/WEBP, max 2 MB).
- **Intelligent Priority Engine & Live Preview:** Transparent 0–100 weighted scoring with factor bars, plain-English context explanation, and immediate safety override.
- **Automated Department Routing:** Rule-based routing across 7 departments with admin override capability.
- **Duplicate & Recurring Issue Detection:** Real-time similarity warning against unresolved complaints in the same building/category/keywords without auto-merging.
- **End-to-End Complaint Tracking:** Visual lifecycle stepper (`Submitted → Under Review → Assigned → In Progress → Resolved`, plus `Reopened` and `Rejected`) and timestamped audit log.
- **Role-Based Dashboards:** Dedicated experiences for Student/Faculty, Maintenance Staff, and Campus Administrator, plus a clearly labelled Hackathon Demo Persona Switcher.
- **Campus Analytics:** Interactive Recharts visualizations (Category distribution, Priority breakdown, Building hotspots, 10-day Reported vs. Resolved trend, Department workload) with multi-facet filtering.

## 6. Intelligent Prioritization Methodology

Each complaint is normalized across 5 factors (0–100 each):

| Factor | Weight | Signal Inputs |
| --- | :---: | --- |
| **Safety Risk** | 35% | Immediate threat flag, severity, category hazard baseline, safety keywords |
| **People Affected** | 20% | Normalized headcount brackets (1–2 up to 150+) |
| **Urgency** | 20% | Reported urgency (`Low` to `Immediate`) + severity modifier |
| **Operational Impact** | 15% | Academic/utility disruption + campus building criticality |
| **Recurrence** | 10% | Frequency (`First Occurrence` to `Chronic`) + unresolved similar issues |

**Formula:**

```text
Priority Score = (Safety × 0.35) + (People Affected × 0.20) + (Urgency × 0.20) + (Operational Impact × 0.15) + (Recurrence × 0.10)
```

**Classification Thresholds:**
- **80–100:** `Critical` (Immediate response: 1–2 hours)
- **60–79:** `High` (Urgent response: within 6 hours)
- **35–59:** `Medium` (Standard response: 24–48 hours)
- **0–34:** `Low` (Scheduled maintenance: 3–5 business days)
- **Safety Override:** Any complaint marked as an immediate threat to human safety is classified as `Critical` regardless of calculated score.

## 7. Department Routing Rules

| Issue Category | Recommended Department |
| --- | --- |
| Electrical | Electrical Department |
| Plumbing & Water | Plumbing Department |
| Internet & IT | IT Department |
| Classroom & Furniture | Infrastructure Department |
| Laboratory Equipment | Laboratory Maintenance |
| Sanitation & Housekeeping | Housekeeping Department |
| Campus Safety & Lighting | Campus Safety Department |

## 8. Technology Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS 3, React Router 7
- **Icons & Data Visualization:** Lucide React, Recharts
- **Database & Schema Design:** PostgreSQL / Supabase schema (`supabase/schema.sql`) with Row Level Security (RLS)
- **Local Demo Mode:** Browser `localStorage` persistence seeded with 18 realistic campus complaints (clearly labelled in UI when Supabase env vars are not set)
- **Testing:** Vitest (`src/tests/campusfix.test.ts`)
- **Hosting Ready:** Vercel (`vercel.json` SPA rewrites)

## 9. System Architecture

```text
src/
├── components/       # Reusable UI (AppLayout, PriorityBadge, PriorityBreakdownCard, IssueTimeline, IssuesTable, Filters)
├── constants/        # Categories, buildings, department metadata, scoring weights, demo personas
├── context/          # CampusFixContext state & action orchestration
├── data/             # Deterministic 18-complaint demo dataset generated through calculatePriority()
├── engine/           # priorityEngine.ts, duplicateDetector.ts, analyticsEngine.ts
├── pages/            # All 10 routes (Landing, Login/Demo, Student, Report, MyComplaints, Detail, Staff, Admin, Analytics, Settings)
├── services/         # dataService.ts (validation, RBAC checks, persistence abstraction)
├── tests/            # Vitest unit & workflow integration tests
└── types/            # Strict TypeScript interfaces
supabase/
└── schema.sql        # PostgreSQL tables, constraints, indexes, and RLS policies
```

## 10. Database Schema (`supabase/schema.sql`)

Includes five normalized relational tables:
- `departments` (`id`, `name`, `description`, `sla_target_hours`, `created_at`)
- `users` (`id`, `name`, `email`, `role`, `department`, `created_at`)
- `issues` (`id`, `complaint_id`, `title`, `description`, `category`, `location`, `severity`, `urgency`, `people_affected`, `operational_impact`, `recurrence`, `immediate_safety_threat`, `priority_score`, `priority_level`, `safety_override`, `priority_explanation`, `recommended_department`, `assigned_department`, `assigned_staff`, `status`, `reported_by`, `created_at`, `updated_at`, `resolved_at`)
- `issue_updates` (`id`, `issue_id`, `previous_status`, `new_status`, `update_note`, `updated_by`, `created_at`)
- `attachments` (`id`, `issue_id`, `file_url`, `file_name`, `file_type`, `file_size`, `created_at`)

## 11. Installation & Local Development

### Prerequisites
- Node.js 18+ (tested on Node v24.18.0) and npm

### Setup
```bash
git clone <YOUR_PUBLIC_GITHUB_REPO_URL>
cd campusfix
npm install
cp .env.example .env
npm run dev
```

### Environment Variables (`.env`)
```env
# Optional: Leave blank to run in clearly labelled Local Demo Mode (browser localStorage)
VITE_SUPABASE_URL=
VITE_SUPABASE_ANON_KEY=
```

### Verification Commands
```bash
npm run lint     # TypeScript type-check
npm test         # Vitest engine, RBAC, validation & analytics suite
npm run build    # Production bundle (dist/)
```

## 12. Deployment Instructions (Vercel)

1. Push the single `main` branch to your public GitHub repository.
2. Import the repository in [Vercel](https://vercel.com) (Framework Preset: **Vite**).
3. Build command: `npm run build` · Output directory: `dist`.
4. (Optional) Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` in Vercel Environment Variables.
5. `vercel.json` is preconfigured so all SPA routes resolve cleanly on direct page refresh.

## 13. Security Considerations

- No secrets, API keys, or service-role credentials are committed or exposed in client code.
- Inputs are validated and sanitized before persistence; unsafe HTML injection is avoided.
- Optional image attachments are strictly validated for MIME type (`image/jpeg`, `image/png`, `image/webp`) and max size (`2 MB`).
- Role-based authorization checks prevent students/faculty from modifying priority or department assignments and restrict staff updates to their assigned department.
- PostgreSQL schema includes Row Level Security (RLS) policies for production Supabase deployments.

## 14. Assumptions & Limitations

- **Demo Mode Persistence:** Without configured Supabase credentials, CampusFix persists data in the user's browser `localStorage`. Data persists across browser refreshes on that device, but is not shared across separate users or devices.
- **Demo Authentication:** The Demo Role Switcher is intended solely for hackathon demonstration and does not represent production authentication.
- **No External AI Dependency:** Priority scoring and explanations use deterministic rule-based weighted logic so the system remains fast, transparent, and functional offline or without external LLM API keys.

## 15. Testing Information

Automated tests in `src/tests/campusfix.test.ts` verify:
- Low, High, and Critical priority calculations and factor weighting.
- Critical Safety Override behavior.
- Category-to-department routing across all 7 departments.
- Duplicate detection matching on unresolved issues.
- Input & attachment validation errors.
- Role-based access enforcement (student/wrong-department staff blocks).
- Dynamic KPI and analytics recalculation.

## 16. Demo Access & Submission Links

- **Live Application URL:** *Pending deployment — deploy `main` branch to Vercel and update this link before final submission*
- **Public GitHub Repository URL:** *Pending GitHub remote creation & push — update this link before final submission*
- **Demo Personas Available on `/login`:**
  - Student: `Aarav Mehta` (`aarav.mehta@campus.edu`)
  - Faculty: `Dr. Priya Nair` (`priya.nair@campus.edu`)
  - Maintenance Staff: `Rajesh Kumar` (Electrical), `Suresh Verma` (Plumbing), `Neha Joshi` (IT), and 4 more department leads
  - Campus Administrator: `Vikram Rao` (`vikram.rao@campus.edu`)
