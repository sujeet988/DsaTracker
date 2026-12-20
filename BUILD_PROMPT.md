# Build brief: DSA practice platform (MVP, built to grow)

You are building a working web app from an empty folder. Read the whole brief before you start. Where it is silent, choose the simplest option that keeps the design extensible, and note the choice in the README.

## 1. Goal
Build a web app for practicing data structures and algorithms, similar to NeetCode, AlgoMaster and Hello Interview. Phase 1 covers **DSA only**, but the design must make it easy to add later:
- more subjects and courses (System Design, SQL, an AI course),
- more roles (admin vs learner now; e.g. instructor later),
- paid plans (monthly, annual, lifetime, custom/admin-granted).

Visual and behavior reference: the interactive demo at https://claude.ai/artifact/QdNR1PEeCGhN8GbfQDEJ3J. Match its layout, flows and look. If you cannot open it, this brief is the source of truth.

## 2. Tech stack
- Vite + React 18 + TypeScript (strict mode).
- Real Bootstrap 5 via the `bootstrap` and `react-bootstrap` packages (not copied CSS), plus a small custom theme layer (CSS variables) for the brand.
- React Router v6 with route guards `RequireAuth` and `RequireAdmin`.
- TanStack Query for all data access. Zustand only for auth/session and UI state (theme, sidebar open).
- React Hook Form + Zod for forms. Recharts for charts. Vitest + React Testing Library for tests.
- **No backend yet.** All data goes through a repository/service layer backed by localStorage. Every method is async (returns a Promise), so a REST API can replace it by changing one file (`src/services/index.ts`). Add the env switch `VITE_USE_API` (default `false`); when `true`, the remote repositories are used (stubs that call an `apiClient` are fine for now).
- Version the localStorage keys (e.g. `dsa:v1:*`) and seed them on first run.

## 2.1 Code principles (apply to every file you write)
- **Simple and readable first.** Plain, boring code beats clever code. Small files and small functions (one job each, roughly under 40 lines). Descriptive names, no abbreviations, no deep nesting. Comment the *why*, not the *what*.
- **Logic is separate from UI.** Business rules (streak, stats, quiz scoring, permissions, plan/entitlement math, filtering, sorting) live in pure functions under `src/core/`: no React, no localStorage, no `Date.now()` hidden inside. Pass `now` and data in as arguments so tests are deterministic.
- **Components stay thin.** A component fetches via a hook, calls core functions and renders. Forms, tables and cards are small reusable components, not copy-pasted.
- **Depend on interfaces, not implementations.** UI code imports repository and auth *interfaces* through `src/services/index.ts`, never `localStorage` directly.
- **Unit-testable by design.** Every rule in `src/core/` has tests. A service or component that needs a clock, id generator or storage receives it as a parameter or from one injectable place.
- **Open for extension, closed for modification.** Adding a role, action, plan, course, item type or subject must mean adding a record, a map entry or one new file, not editing many `if/else` or `switch` blocks. Prefer lookup maps and registries over conditionals.
- **No duplicated rules.** If two places need the same rule (e.g. "is this question solved?"), it exists once in `src/core/`.
- **Typed everywhere.** No `any`. Parse external or stored data with Zod at the boundary.

## 2.2 Configuration instead of hardcoding
Anything that is fixed *today* but could reasonably change or come from a server/admin later goes in `src/config/` (typed, one export per concern) or in seed data. It must not appear as a literal in components. At minimum:
- **Branding:** app name, tagline, logo text, support email, theme colors (also exposed as CSS variables).
- **Defaults:** default monthly goal, activity grid weeks (13), chart months (6), default difficulty list and colors, page size.
- **Plans and entitlements:** the id of the free plan and the entitlement prefixes (`course:`, `quiz:`, `feature:`) come from config or data, never inline strings in logic.
- **Subjects and roles:** the active subject, the role list and the role → permissions map.
- **Navigation:** sidebar and bottom-tab items are a data array (label, path, icon, optional required permission or entitlement), so adding a page or hiding one by role is a one-line change.
- **Feature flags:** `demoMode`, `useApi`, payments on/off, Google sign-in on/off, "Practice" enabled/disabled.
- **Copy that is likely to change:** upgrade banner text, empty-state messages and plan marketing bullets live in config or data.
- **Demo/mock-only values** (demo accounts, demo password, simulated latency, demo prices) live in one clearly named mock module or seed file so they can be deleted in one step.
Document each config file in the README and say which values are meant to become dynamic (admin-editable or API-served) later.

## 3. Design
- **Responsive:** one set of pages that adapts, using Bootstrap Container/Row/Col. No separate mobile pages.
- **Desktop (≥768px):** fixed left sidebar.
- **Mobile (<768px):** the sidebar becomes an Offcanvas drawer opened from a top bar, plus a bottom tab bar (Dashboard, Roadmap, Questions, Quizzes). The top-bar avatar opens Profile.
- **Brand:** deep navy sidebar `#0f172a`, teal accent `#0f766e` (link color `#5eead4` in dark mode), Plus Jakarta Sans font, a small node-graph logo mark (inline SVG).
- **Light and dark mode**, toggled by the user and remembered.
- **Accessibility:** real `<button>`/`<a>` elements, labels on every input, visible focus rings, 44px minimum touch targets, text contrast of at least 4.5:1, `prefers-reduced-motion` respected.
- **States:** every data view has loading, empty and error states. Deletes use an in-page confirm dialog (Bootstrap Modal), never `window.alert`/`confirm`. Use toasts for success feedback.

## 4. Public area (before login)
Header: logo on the left; on the right **Courses**, **Log in**, **Sign up**. On phones, show only the logo mark (no wordmark) so everything fits on one line.

- **Home:** headline, "Start free" (→ Sign up) and "Browse courses" (→ Courses) buttons, three feature cards (roadmap by pattern, progress tracking, quizzes), and the course list.
- **Courses (public):** free course shows "Start free"; paid course shows "Log in to unlock"; upcoming course shows a disabled "Coming soon".
- **Log in** (`/login`) and **Sign up** (`/signup`) as separate routes: email + password (validated with Zod) and a "Continue with Google" button. Both use a mock `AuthService` behind an interface, so real auth (Firebase, Supabase or our own API) can be plugged in later.
- After login, go to the page the user was trying to reach, or the Dashboard.
- **Log out** returns to the public Home.
- Seed two demo accounts and show them as a hint on the login page: `learner@demo.dev` and `admin@demo.dev`, password `demo1234`.

## 5. App area (after login)
**Left menu, in order:** logo, subject switcher ("Subject: DSA"; other subjects listed but disabled), Dashboard, Roadmap, Courses, Questions, Quizzes, Plans & billing, Admin (admins only), Practice (disabled, with a "Soon" tag), then an **Upgrade** button (free users only), then the user row (avatar + name; opens Profile).

### 5.1 Dashboard
- "Continue where you left off" card: the next unsolved question in roadmap order, with a button that opens it.
- Current streak: consecutive days with at least one solve, counting back from today (or from yesterday if nothing is solved yet today).
- Solved overall and by difficulty (Easy/Medium/Hard), shown as solved/total.
- 13-week activity grid (one cell per day, shaded by solves that day).
- Monthly solved bar chart for the last 6 months, with the user's monthly goal drawn as a reference line.
- Progress by pattern (progress bars).

### 5.2 Roadmap
Ordered patterns: Arrays & Hashing, Two Pointers, Sliding Window, Stack, Binary Search, Linked List, Trees, Graphs, then any extra patterns from data. Each shows a numbered step, a progress bar (solved/total), and a **Start / Continue / Review** button (none / some / all solved) that opens Questions filtered to that pattern.

### 5.3 Questions
- Search by title; filter by pattern, difficulty and "bookmarked only". Filters are reflected in the URL query string.
- Per question: title linking to LeetCode (new tab), difficulty badge, pattern, status **Todo / Attempted / Solved**, bookmark star, and a personal note (edited in a modal).
- Setting a question to Solved records `solvedAt`; moving it away from Solved clears it.
- Select-all and bulk **Mark solved / Mark unsolved**. Bulk delete is admin only.
- Admins also get Add, Edit and Delete question (form modal with Zod validation; delete via confirm dialog).
- On mobile, each table row becomes a stacked card.

### 5.4 Courses
Cards with Free/Pro tags; locked state (lock icon + "Upgrade to unlock" → Plans) for paid courses the user cannot access; disabled "Coming soon" state for upcoming courses.

### 5.5 Quizzes
- List of quizzes; paid quizzes are locked for users without access.
- Single-answer questions use radio buttons; multi-answer questions use checkboxes and say "Select all that apply".
- A question counter ("Question 2 of 3") with a progress bar; Next/Back navigation.
- Results page: score, and for each question the user's answer, the correct answer and the explanation.
- **Scoring rule:** a question is correct only if the selected set of option IDs exactly equals the correct set (order does not matter; no partial credit).
- Save each attempt as a `QuizAttempt` and show the best and last score on the quiz list.

### 5.6 Plans & billing
Free, Pro Monthly and Pro Annual cards (Annual shows a savings badge computed from the prices), the user's current plan marked, and a Free vs Pro comparison table. Add a note that lifetime and custom plans are granted by admins. Use demo prices only and take no payment: "Choose plan" shows a "Payments are not enabled in this demo" message (extension point for a payment provider).

### 5.7 Profile
Name, email (read-only), sign-in method, monthly goal (number), Save, and Log out. **Demo only:** a "Demo controls" panel to switch role (learner/admin) and plan, and a "Reset demo data" button. Hide this panel behind a `VITE_DEMO_MODE` flag (default `true`).

### 5.8 Admin (admins only)
- Courses table: publish/unpublish, and "Add course" (created as a draft).
- Users list: role and current plan, with plan assignment (creates a `Subscription` with `source: "admin_grant"`, which is how lifetime and custom plans are given).

## 6. Roles and permissions
- Roles: `learner` and `admin` (more later, e.g. `instructor`).
- **Admin only:** add/edit/delete questions, add/publish courses, manage users and plans. Hide these controls from learners **and** guard every one of these actions in the service layer (throw a `ForbiddenError`), not only in the UI.
- **Learners:** statuses, bookmarks, notes, bulk mark solved/unsolved, quizzes, dashboard, profile.
- Use helpers in `src/core/permissions`, never scattered role checks:
  - `can(user, action)`, e.g. `can(user, "question:create")`, backed by a role → permissions map.
  - `hasAccess(user, entitlement)`, e.g. `hasAccess(user, "course:dsa-core")`, which checks the entitlements of the user's active subscriptions plus the Free plan. Support wildcards (`course:*`). Admins have access to everything.
- README note: when a backend is added, **the server must enforce roles and entitlements on every request**. Client-side checks are only for what to display.

## 7. Extensible data model (TypeScript, in `src/types/`)
```ts
type ID = string;
type ISODate = string;
type Role = "learner" | "admin";

interface User {
  id: ID; email: string; name: string; role: Role; avatarUrl?: string;
  provider: "password" | "google"; monthlyGoal: number; createdAt: ISODate;
}

interface Subject { id: ID; name: string; slug: string; status: "active" | "soon" }
interface Course {
  id: ID; subjectId: ID; title: string; slug: string; description: string;
  status: "draft" | "published" | "soon"; accessLevel: "free" | "paid";
  requiredEntitlement?: string;          // e.g. "course:system-design"
}
interface Module { id: ID; courseId: ID; title: string; order: number }   // a roadmap pattern is a Module

interface ItemBase { id: ID; moduleId: ID; title: string; order: number }
type Item =
  | (ItemBase & { kind: "question"; link: string; difficulty: "Easy" | "Medium" | "Hard" })   // its pattern is its module
  | (ItemBase & { kind: "quiz"; quizId: ID })
  | (ItemBase & { kind: "lesson"; contentUrl: string })
  | (ItemBase & { kind: "coding"; starterCode: string; tests: string })   // later
  | (ItemBase & { kind: "ai"; promptTemplateId: ID });                    // later

interface ItemProgress {
  userId: ID; itemId: ID; status: "todo" | "attempted" | "solved";
  solvedAt?: ISODate; bookmarked: boolean; note?: string; updatedAt: ISODate;
}

interface QuizQuestion {
  id: ID; prompt: string; options: { id: ID; text: string }[];
  correctOptionIds: ID[]; allowMultiple: boolean; explanation?: string;
}
interface Quiz { id: ID; subjectId: ID; title: string; requiredEntitlement?: string; questions: QuizQuestion[] }
interface QuizAttempt {
  id: ID; userId: ID; quizId: ID;
  answers: { quizQuestionId: ID; selectedOptionIds: ID[] }[];
  score: number; total: number; completedAt: ISODate;
}

type BillingType = "free" | "recurring" | "lifetime" | "custom";
interface Plan {
  id: ID; name: string; billingType: BillingType; interval?: "month" | "year";
  priceMinor?: number; currency?: string; entitlements: string[]; isPublic: boolean;
}
interface Subscription {
  id: ID; userId: ID; planId: ID;
  status: "active" | "trialing" | "past_due" | "canceled" | "expired";
  currentPeriodEnd?: ISODate; source: "payment" | "coupon" | "admin_grant";
}
```
Rules:
- Content and plans are data. A new course, plan or bundle is a new record, not new UI code.
- Entitlements are strings such as `course:dsa-core`, `feature:ai-tutor`, `course:*`.
- Each item `kind` has its own renderer in `src/item-renderers/`, registered in a single map keyed by `kind`. Adding an item type means adding one type variant and one renderer.

## 8. Folder structure
```
src/
  app/             router, providers, layouts, RequireAuth, RequireAdmin
  config/          branding, defaults, feature flags, navigation, role permissions (typed)
  core/            auth (session store), permissions (can, hasAccess), plans, stats, quiz scoring, api client
  features/        public, auth, dashboard, roadmap, courses, questions, quizzes, billing, profile, admin
  item-renderers/  question, quiz, lesson, coding, ai (+ registry)
  services/        repositories/{interfaces, local, remote}, auth, index.ts (picks local or remote)
  components/      generic UI (ConfirmDialog, EmptyState, ErrorState, Loading, Logo, ...)
  styles/          theme variables, global styles
  data/            seed JSON
  types/
```
Keep business logic (stats, streak, scoring, permissions) in plain functions under `src/core/` so it is easy to unit-test.

## 9. Seed data
- Roadmap patterns are the **modules** of the DSA Core course (no separate Pattern type); a question's pattern is its module, so adding a pattern means adding a module record.
- Subject: DSA (active); System Design, SQL, AI (soon).
- Courses: **DSA Core** (free, published), **System Design** (paid, published), **AI Engineering** (paid, coming soon).
- 16 starter questions with real LeetCode links, 2 per pattern across the 8 patterns, mixed difficulties. Include Two Sum, 3Sum, Valid Parentheses, Binary Search, Reverse Linked List, Number of Islands and Minimum Window Substring.
- Quizzes: **DSA basics** (free, 3 questions, two of them multi-answer) and **Graphs deep dive** (paid).
- Plans: Free, Pro Monthly, Pro Annual (demo prices, e.g. $12/month and $96/year), plus a non-public Lifetime plan for admin grants.
- Demo users: one learner (on Free) and one admin. Give the learner some solved questions over the past few weeks so the dashboard is not empty.

## 10. Build order
Work step by step. After each step, make sure `npm run build` and `npm test` pass, then briefly list what was built and what comes next.
1. Project setup, theme, types, repositories, seed data.
2. Public pages, mock auth, route guards.
3. App shell: sidebar, offcanvas drawer, bottom tabs, light/dark mode.
4. Questions (statuses, bookmarks, notes, filters, bulk actions, admin CRUD).
5. Roadmap and dashboard (streak, activity grid, monthly chart, goal, continue card).
6. Quizzes with multi-select scoring and attempts.
7. Courses, plans page, `hasAccess` locks.
8. Profile and admin pages.
9. Tests, accessibility pass, README.

## 11. Out of scope for now
Real payments, real Google/email auth, AI features, the in-browser code editor, email verification, password reset, onboarding. Leave a clear, named extension point for each (an interface, a stub or a `TODO(extension):` comment) and list them in the README.

## 12. Deliverables
- A runnable project: `npm install && npm run dev`. Also `npm run build`, `npm test`, `npm run lint`.
- `.env.example` with `VITE_USE_API` and `VITE_DEMO_MODE`.
- A README covering: the code principles (2.1), the config files and which values should become dynamic (2.2), folder structure, demo accounts, how to add a course, a plan and an item type, how to swap in a REST API, the extension points, and the server-side enforcement note.
- Unit tests for: stats (solved counts, streak, activity grid, monthly totals), quiz scoring (single, multi, partial = wrong, empty = wrong), `can()` and `hasAccess()` (including wildcards and admin). Add at least one component test for a route guard.
