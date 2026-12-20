# AlgoTrail: DSA practice platform

A web app for practicing data structures and algorithms by pattern. Phase 1 covers DSA only, but it is built so more courses, subjects, roles and paid plans can be added later.

Build progress is in [HELP.md](HELP.md). Full requirements are in [BUILD_PROMPT.md](BUILD_PROMPT.md).

## How to run

You need Node.js 20 or newer.

```bash
npm install        # first time only
npm run dev        # start the app at http://localhost:5173
```

Other commands:

| Command | What it does |
|---|---|
| `npm test` | Run the unit tests once |
| `npm run test:watch` | Re-run tests when files change |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Check code style |

Optional settings go in a `.env` file (copy `.env.example`):

| Variable | Default | Meaning |
|---|---|---|
| `VITE_USE_API` | `false` | `true` uses the REST API instead of localStorage |
| `VITE_API_URL` | `http://localhost:3000/api` | Base URL of the REST API |
| `VITE_DEMO_MODE` | `true` | Shows demo controls on the Profile page |

**Demo accounts** (password `demo1234`): `learner@demo.dev` and `admin@demo.dev`. The login page has buttons that fill them in.

**Reset the data:** clear this site's localStorage in the browser (keys start with `dsa:v1:`).

**Deploying:** see [deployment/prod-deployment-notes.md](deployment/prod-deployment-notes.md) (Azure Static Web Apps or Blob Storage).

## What works today

- Public Home page, Courses page, Log in and Sign up (mock auth), light and dark mode.
- Not connected yet: the app area (`/app`). Some of its pages are written but get registered phase by phase. See [HELP.md](HELP.md).

## System design

### Big picture

```
 Browser
 ┌──────────────────────────────────────────────────────────┐
 │  Pages (features/)   ← thin: load data, render           │
 │        │                                                 │
 │        ▼                                                 │
 │  Query hooks (core/queries.ts, TanStack Query)           │
 │        │                       ┌── core/ pure rules ──┐  │
 │        │                       │ permissions, stats,  │  │
 │        │                       │ quiz scoring, plans, │  │
 │        │                       │ course state, filters│  │
 │        ▼                       └──────────────────────┘  │
 │  services/index.ts  ── picks one ──┐                     │
 │        │                           │                     │
 │  local repositories          remote repositories         │
 │  (localStorage, today)       (REST API, later)           │
 └──────────────────────────────────────────────────────────┘
```

The idea: pages never touch storage. They call hooks, the hooks call a repository interface, and `src/services/index.ts` decides whether that is localStorage or a REST API. Switching to a real backend means setting `VITE_USE_API=true` and finishing the remote repositories. No page changes.

### Folder structure

```
src/
  app/             router, providers, layouts, route guards, sidebar
  config/          branding, defaults, feature flags, navigation, roles, copy
  core/            pure logic (no React): permissions, stats, quiz, plans, courses, questions
                   plus auth store, UI store, query hooks
  features/        one folder per page area: public, auth, courses, dashboard, roadmap, ...
  item-renderers/  one renderer per item kind (question, quiz, lesson, coding, ai)
  services/        repositories (interfaces, local, remote) and the auth service
  components/      generic UI: logo, loading/empty/error states, confirm dialog, toasts
  styles/          Bootstrap theme (Sass) and global CSS
  data/            seed JSON (subjects, courses, modules, questions, quizzes, plans, users)
  types/           shared TypeScript types
  test/            test setup
```

### Data model

Content and plans are data, not code.

- **Subject** → **Course** → **Module** → **Item**. A roadmap pattern (Arrays & Hashing, Graphs, ...) is a Module.
- **Item** has a `kind`: `question`, `quiz`, `lesson`, `coding` (later), `ai` (later). Each kind has its own renderer in `src/item-renderers/`.
- **ItemProgress**: per user and item: status (todo, attempted, solved), `solvedAt`, bookmark, note.
- **Quiz** → **QuizQuestion**. **QuizAttempt** stores answers and score.
- **Plan** has `entitlements` such as `course:dsa-core` or `course:*`. **Subscription** links a user to a plan (`source`: payment, coupon, admin_grant).
- **User** has a `role`: `learner` or `admin`.

Types are in `src/types/index.ts`.

### Roles and access

Two separate questions, two helpers in `src/core/permissions.ts`:

- `can(user, "question:create")`: may this role do this action? The role to actions map is in `src/config/roles.ts`.
- `hasAccess(viewer, "course:system-design")`: does this user's plan unlock this content? Supports wildcards (`course:*`). Admins can access everything.

Admin-only controls are hidden for learners **and** refused in the service layer (`assertCan` throws `ForbiddenError`).

> **When a backend is added, the server must enforce roles and entitlements on every request.** Client-side checks only decide what to show.

### Where data lives today

localStorage, versioned with the prefix `dsa:v1:`. On first run it is filled from `src/data/*.json`. Every repository method is `async`, so replacing it with a real API does not change the callers. Mock login stores plain-text passwords locally. That is only acceptable because it is a local mock.

## How to extend

| I want to... | Do this |
|---|---|
| Add a course | Add a record to `src/data/courses.json` (and modules/items). No UI code. |
| Add a plan | Add a record to `src/data/plans.json` with its `entitlements`. |
| Add a roadmap pattern | Add a module to `src/data/modules.json`, then questions that point to it. |
| Add a role | Add it to the `Role` type, then list its actions in `src/config/roles.ts`. |
| Add a privileged action | Add it to `Action` in `src/config/roles.ts`, grant it to roles, call `assertCan` in the service. |
| Add a menu page | Add a line in `src/config/navigation.ts` and a route in `src/app/router.tsx`. |
| Add an item type | Add a variant to `Item` in `src/types`, write a renderer, register it in `src/item-renderers/index.tsx`. TypeScript errors until you do. |
| Change copy or branding | Edit `src/config/app.ts` and `src/config/marketing.ts`. |
| Use a real API | Set `VITE_USE_API=true` and finish `src/services/repositories/remote/`. Add a real `AuthService` in `src/services/auth/`. |

## Values meant to become dynamic later

These are fixed today but isolated so they can come from an admin screen or API: app name and tagline, default monthly goal, chart and grid sizes, the active subject and roadmap course (`src/config/app.ts`), marketing copy and plan comparison (`src/config/marketing.ts`), navigation items, role permissions, and the free plan id.

## Extension points (not built yet)

Real payments, real Google and email auth, email verification, password reset, AI features, the in-browser code editor, onboarding. Search for `TODO(extension)` in the code.

## Tech stack

Vite, React 18, TypeScript, Bootstrap 5 with react-bootstrap, React Router 6, TanStack Query, Zustand (session and UI only), React Hook Form with Zod, Recharts, Vitest with Testing Library.
