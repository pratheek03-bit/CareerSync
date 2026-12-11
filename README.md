<img width="10060" height="7268" alt="pratheek03-bit-careersync-diagram" src="https://github.com/user-attachments/assets/6cba66de-9707-4df6-9d88-b8a872aafd45" /># CareerSync

> A direct student-to-engineering-team network: AI-powered courses and career roadmaps, one-click internship applications, employer hiring hubs, and platform administration, all in one role-based web app.

![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-06B6D4?logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-Auth%20%7C%20Postgres%20%7C%20Edge-3ECF8E?logo=supabase&logoColor=white)
![Gemini](https://img.shields.io/badge/Google-Gemini-4285F4?logo=google&logoColor=white)

---

## Table of Contents

1. [Overview](#overview)
2. [Features](#features)
3. [How It Works (Flow)](#how-it-works-flow)
4. [Tech Stack](#tech-stack)
5. [Architecture](#architecture)
6. [Project Structure](#project-structure)
7. [Getting Started](#getting-started)
8. [Environment Variables](#environment-variables)
9. [Database & Supabase Setup](#database--supabase-setup)
10. [AI Roadmap Edge Function](#ai-roadmap-edge-function)
11. [Scripts](#scripts)
12. [Security Notes](#security-notes)
13. [Roadmap](#roadmap)
14. [Contributing](#contributing)
15. [License](#license)

---

## Overview

CareerSync connects **engineering students** directly with **employers**, with an **admin** layer keeping the platform trustworthy. Students build a profile, learn through curated courses, follow an AI-generated roadmap toward a target role, and apply to internships. Employers publish internships and manage applicants. Admins verify employers, moderate listings, and review certificates.

Three roles, three dashboards:

| Role | Purpose |
| --- | --- |
| **Candidate** | Learn, build a roadmap, apply to internships, track applications |
| **Employer** | Publish internships, review and shortlist applicants |
| **Admin** | Verify employers, moderate content, view analytics and audit logs |

## Features

### Candidate

- **Overview**: profile completion, career readiness, weekly activity, activity feed
- **AI Courses**: curated courses (Coursera, NPTEL, edX, freeCodeCamp) with status tracking and skill-gap tags
- **AI Roadmap**: Gemini-generated phased learning plan based on target role, current skills, and timeline, with checkable tasks
- **Internships**: browse verified, active internships; filter by branch, work mode, stipend
- **My Applications**: track status (Applied → Under Review → Shortlisted → Interview → Selected / Rejected)
- **My Certificates**: certificate verification status
- **Resume Builder**, **Profile**, **Settings**

### Employer

- **Overview** with hiring stats and activity
- **Publish Internship** and manage listings (Active / Draft / Closed)
- **Applicants** queue with shortlist / reject actions
- **Shortlisted** candidates, **Company Profile**, **Notifications**, **Settings**

### Admin

- **Overview** and **Reports & Analytics**
- **Candidates** and **Employers** management
- **Employer Verification** (Pending Review / Approved / Additional Info Requested / Rejected)
- **Internship Moderation** and **Certificate Verification**
- **Audit Logs**, **Settings**

### Platform

- Email/password auth with **email confirmation** (link or 6-digit code) and **password reset**
- **Role-based route protection**
- **Dark / light theme**
- **Row Level Security (RLS)** enforced in Postgres

## How It Works (Flow)

The following diagram describe the main CareerSync workflows. Dagram are used so they remain editable directly in this README and render on GitHub.

<img width="10060" height="7268" alt="pratheek03-bit-careersync-diagram" src="https://github.com/user-attachments/assets/a51b1923-f228-4b06-ae86-41f194bbafbe" />


> **Implementation note:** Admin governance is documented as a planned workflow. The admin dashboard and its verification/moderation tools are not currently implemented in the deployed CareerSync application.

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19, TypeScript, React Router 7 |
| Build tool | Vite |
| Styling | Tailwind CSS 4 |
| UI extras | `lucide-react` icons, `motion` animations |
| Backend / Auth | Supabase (Auth, Postgres, RLS) |
| Serverless | Supabase Edge Functions (Deno) |
| AI | Google Gemini API |
| Package managers | npm (`package-lock.json`) or Bun (`bun.lock`) |

## Architecture

```text
┌────────────────────────────┐
│ React SPA (Vite)           │
│ pages → components         │
│ context (Auth/Theme/Toast) │
│ services (API layer)       │
└─────────────┬──────────────┘
              │ supabase-js (anon key + user JWT)
              ▼
┌────────────────────────────┐       ┌────────────────────────┐
│ Supabase                   │       │ Edge Function          │
│ Auth · Postgres · RLS      │◄─────►│ generate-roadmap       │
└────────────────────────────┘       └───────────┬────────────┘
                                                 │ GEMINI_API_KEY
                                                 │ (server-side)
                                                 ▼
                                         Google Gemini API
```

The UI talks to Supabase only through the `src/services/*` layer, so components stay free of data-access code.

## Project Structure

```text
CareerSync/
├── design/                     # Original HTML design references
├── src/
│   ├── App.tsx                 # Routes + providers
│   ├── main.tsx
│   ├── components/
│   │   ├── admin/              # Admin dashboard tabs
│   │   ├── auth/               # Login / signup panels, ProtectedRoute
│   │   ├── candidate/          # Candidate dashboard tabs
│   │   ├── employer/           # Employer dashboard tabs
│   │   └── common/             # Modal, SidebarLayout, ThemeToggle, etc.
│   ├── context/                # AuthContext, ThemeContext, ToastContext
│   ├── data/mockData.ts        # Seed/demo data for not-yet-wired features
│   ├── hooks/useAuth.ts
│   ├── lib/supabase.ts         # Supabase client + env validation
│   ├── pages/                  # Route-level pages
│   ├── services/               # auth, candidate, employer, admin, course, roadmap
│   └── types/index.ts          # Shared TypeScript types
├── supabase/
│   ├── config.jsonc
│   ├── functions/
│   │   └── generate-roadmap/   # AI roadmap Edge Function
│   └── migrations/             # SQL schema + RLS policies
├── index.html
├── vite.config.ts
└── package.json
```

## Getting Started

### Prerequisites

- **Node.js 20+** (or Bun)
- A **Supabase** project ([supabase.com](https://supabase.com))
- A **Google Gemini API key** ([aistudio.google.com](https://aistudio.google.com)) for the AI roadmap
- [Supabase CLI](https://supabase.com/docs/guides/cli) for migrations and Edge Function deploys

### Installation

```bash
# 1. Clone
git clone https://github.com/<your-username>/CareerSync.git
cd CareerSync

# 2. Install dependencies
npm install

# 3. Configure environment (see next section)
cp .env.example .env.local

# 4. Start the dev server (http://localhost:3000)
npm run dev
```

## Environment Variables

Create a `.env.local` file in the project root:

```env
# Frontend (safe to expose: publishable/anon key only)
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-or-publishable-key
```

Server-side secrets go in **Supabase**, not in the frontend:

```bash
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
```

> **Never** put `SUPABASE_SERVICE_ROLE_KEY`, database passwords, or the Gemini key in a `VITE_`-prefixed variable. Anything prefixed `VITE_` is bundled into the public JavaScript.

If the Supabase variables are missing, the app shows a clear configuration error instead of crashing.

## Database & Supabase Setup

```bash
# Log in and link your project
supabase login
supabase link --project-ref <your-project-ref>

# Apply the schema
supabase db push
```

Migrations, in order:

| Migration | Purpose |
| --- | --- |
| `001_initial_auth_schema.sql` | `profiles`, `candidate_profiles`, `employer_profiles`, signup trigger, admin helper, protected-field triggers, RLS |
| `002_internships_applications.sql` | `internships`, `applications`, preparation triggers, RLS |
| `003_internship_visibility_security.sql` | Candidates see only verified, active internships |
| `004_employer_candidate_visibility.sql` | Employers see only profiles of their own applicants |

**Auth settings** (Supabase Dashboard → Authentication):

- Enable **Email** provider with **Confirm email**
- Add `http://localhost:3000/auth/callback` and your production URL to **Redirect URLs**

**Creating an admin:** sign up normally, then update the role in SQL:

```sql
update public.profiles set role = 'admin' where email = 'you@example.com';
```

> Profile role changes are guarded by triggers, so run this from the Supabase SQL editor (service role) rather than from the client.

## AI Roadmap Edge Function

```bash
supabase functions deploy generate-roadmap
supabase secrets set GEMINI_API_KEY=your-gemini-api-key
```

What it does:

- Requires an authenticated **candidate** (JWT + role check)
- Validates input lengths (role ≤ 150, skills ≤ 1000, timeline ≤ 100 characters)
- Calls Gemini with a strict JSON response schema
- Validates the output (3-8 phases, 1-20 tasks each) before saving
- Persists the roadmap through the `save_candidate_roadmap` RPC

The model name is a constant at the top of `supabase/functions/generate-roadmap/index.ts` (`GEMINI_MODEL`). Change it there if you want a different Gemini model.

## Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start dev server on port 3000 |
| `npm run build` | Production build to `dist/` |
| `npm run preview` | Preview the production build |
| `npm run lint` | Type-check with `tsc --noEmit` |
| `npm run clean` | Remove build output |

## Security Notes

- **Row Level Security** is enabled on all tables; policies are role-aware (candidate / employer / admin).
- Database triggers block users from escalating their own role or self-verifying an employer account.
- The Gemini key is only ever read inside the Edge Function.
- `.env` files are git-ignored. Before pushing, confirm no secrets are committed (`git log -p -- .env`).
- The Supabase anon key is designed to be public; RLS is what protects the data.

## Roadmap

- [ ] Replace remaining mock data (courses, admin analytics, certificates) with live database tables
- [ ] Certificate verification pipeline
- [ ] Resume export (PDF)
- [ ] Notifications (email and in-app)
- [ ] Automated tests and CI

## Contributing

1. Fork the repo
2. Create a branch: `git checkout -b feature/your-feature`
3. Commit: `git commit -m "feat: add your feature"`
4. Push: `git push origin feature/your-feature`
5. Open a Pull Request

## License

Add a license of your choice (for example MIT) and update this section.

---

<p align="center">Built with React, Supabase, and Gemini.</p>
