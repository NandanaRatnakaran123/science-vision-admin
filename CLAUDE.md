# CLAUDE.md

Guidance for Claude Code when working in this repository.

## Project

**Science Vision Portal** — back-office for the Science Vision tuition centre (customer site: `../ScienceVision`). Three logins: **admin**, **staff** (tutors) and **student**. Covers attendance (students and staff), fee payments, batches/timetable, exams and results, an activities feed, admission enquiries and announcements. Theme tokens (peacock blue `#0e7490`, rose accent) mirror the website.

## Stack

- Next.js 15 (App Router) + React 19, TypeScript (strict)
- Tailwind CSS v4 (via `@tailwindcss/postcss`, `@import "tailwindcss"` in `globals.css`)
- Zod for validation, clsx for class merging
- Path alias: `@/*` → `src/*`

## Commands

```bash
npm install
npm run dev        # http://localhost:3000
npm run build
npm run lint
npm run typecheck  # tsc --noEmit
```

Run `npm run typecheck` and `npm run lint` before finishing any change. Don't run `next build` while `next dev` is running (they share `.next`).

## Project structure

```
src/
  app/
    login/                 Public login (role tabs: Admin / Staff / Student)
    (dashboard)/           Authenticated shell; nav depends on role (config/nav.ts)
      dashboard/           Role-specific: AdminDashboard / StaffDashboard / StudentDashboard
      attendance/ payments/ students/ (+[id]) staff/ batches/ timetable/
      exams/ (+[id]) activities/ enquiries/ announcements/ settings/
    actions.ts             All server actions (role-checked + zod-validated)
    api/auth/login|logout  Session cookie routes
  components/ui|layout|forms   Primitives, shell, client forms
  services/                Data access layer (people, attendance, payments, exams, comms)
  data/store.ts            DEMO in-memory store on globalThis, seeded relative to today
  lib/                     session (signed cookie), auth (requireUser), demo-users, validators, dates, utils
  types/index.ts           Shared domain types
  middleware.ts            Redirects cookie-less requests to /login
```

Role access: admin = everything; staff = own batches only (attendance, students, exams, timetable, activities, announcements); student = own attendance, payments, results, timetable, announcements. Pages call `requireUser([roles])`; staff are further limited to their own batches in server actions and detail pages.

## Conventions

- **Server Components by default.** `"use client"` only for interactivity (forms, toggles, `usePathname`).
- **Data flow:** page → `services/*` → `data/store.ts` (demo now, real DB later). Keep service signatures stable when swapping the backend; pages never import `data/` directly.
- **Mutations:** server actions in `app/actions.ts`. Call `requireUser` first, validate with Zod (`lib/validators.ts`), `revalidatePath` after, and `logActivity` so it shows in the activities feed.
- **Types:** domain types live in `types/index.ts`.
- **New section:** folder under `(dashboard)/`, service, type, entry in `config/nav.ts` for the roles that can see it, and a `requireUser([...])` guard in the page.
- **Next 15:** `params`, `searchParams` and `cookies()` are async — `await` them.
- **Styling:** Tailwind utilities with the `brand` / `accent` tokens; compose with `cn()`. Reuse `components/ui/*`.
- Named exports for components; default exports only for Next special files.

## Auth (currently DEMO)

- Login rules are not decided yet. Demo accounts are in `lib/demo-users.ts` (admin `fullstacksolutions@gmail.com`/`admin123`, staff `asha@sciencevision.test`/`staff123`, student `anil@example.com`/`student123`). The login screen is one-click: the email is preset and the password field is hidden. Plaintext passwords: replace with a user table and hashed passwords.
- Session = HMAC-signed httpOnly cookie `sv_session` (`lib/session.ts`, key `SESSION_SECRET`; a dev fallback is used outside production, and production throws if it is unset). Signed, not encrypted.
- `middleware.ts` only checks cookie presence. Real verification and role checks happen in `requireUser` (layout, pages, actions). Keep authorization in server code.

## Known TODOs

- Real database. All data is demo data in `data/store.ts` and resets when the server restarts.
- Real login rules, password reset, guardian logins.
- Edit/delete flows, pagination, receipts/PDF, SMS/WhatsApp reminders, connect the website enquiry form to Enquiries.
- Tests (none yet).

## Environment

Copy `.env.example` to `.env.local`. Never commit `.env*` files other than `.env.example`.
