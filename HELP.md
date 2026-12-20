# Build phases (HELP)

The full requirements are in [BUILD_PROMPT.md](BUILD_PROMPT.md). This file tracks the order we build in. One phase at a time: build it, run it, check it, then move on.

After every phase these must pass: `npm run build` and `npm test`.

## Status

| Phase | What | Status |
|---|---|---|
| 0 | Setup: Vite, React, TypeScript, Bootstrap theme, types, seed data, repositories, config | Done |
| 1 | Public Home page, public Courses page, Login and Sign up pages (mock auth) | Done |
| 2 | App shell, sign-in (simulated Google), Profile with logout | Done |
| 3 | Questions: list, search, filters, status, bookmarks, notes, bulk actions, admin add/edit/delete | Done (built early) |
| 4 | Roadmap and Dashboard | Connected, needs a visual check |
| 5 | Quizzes | Planned |
| 6 | Courses, Plans & billing, locked content | Planned |
| 7 | Profile and Admin | Planned |
| 8 | Final pass: accessibility, README, test gaps | Planned |

## Phase details

### Phase 2: App shell and sign-in
- Register the `/app` routes with `RequireAuth` and `RequireAdmin`.
- Desktop: fixed sidebar. Mobile: offcanvas drawer from the top bar, plus bottom tabs (Dashboard, Roadmap, Questions, Quizzes). Top-bar avatar opens Profile.
- Logout returns to the public Home page.
- After login, go to the page the user wanted, or the Dashboard.
- A placeholder page for each menu item.
- Tests for the route guards.

### Phase 3: Questions
- Search; filters for pattern, difficulty, bookmarked only (kept in the URL).
- Status Todo / Attempted / Solved, bookmark star, personal note.
- Select all, bulk Mark solved / unsolved.
- Admin only: add, edit, delete (with confirm dialog), bulk delete.
- Mobile: each row becomes a card.

### Phase 4: Roadmap and Dashboard
- Roadmap: numbered patterns, progress bar, Start / Continue / Review.
- Dashboard: continue card, streak, solved by difficulty, 13-week activity grid, monthly chart with goal, progress by pattern.
- Tests for stats (streak, grid, monthly totals).

### Phase 5: Quizzes
- Single answer (radio) and multi answer (checkbox).
- Question counter and progress bar, results with score and explanations.
- Correct only if the selected set equals the correct set.
- Paid quizzes are locked.

### Phase 6: Courses, Plans & billing
- Courses page: Free / Pro tags, locked and coming soon states.
- Plans page: Free, Pro Monthly, Pro Annual (savings badge), comparison table, note that custom plans are granted by admins. No real payment.

### Phase 7: Profile and Admin
- Profile: name, email, sign-in method, monthly goal, save, log out. Demo controls (switch role and plan, reset data).
- Admin: courses table (publish / unpublish, add as draft), users list with plan assignment.

### Phase 8: Final pass
- Accessibility check: keyboard, focus, contrast, reduced motion.
- README complete: how to add a course, a plan, an item type; how to swap in a REST API.
- Fill test gaps.

## Rules for every phase
- Code is simple and readable, in small files and small functions.
- Business rules are pure functions in `src/core/`, with unit tests.
- Values that may change later go in `src/config/` or seed data, not inside components.
- New roles, plans, courses or item types should be a data or config change, not edits across many files.

## Out of scope for now
Real payments, real Google or email auth, AI features, the in-browser code editor, email verification, password reset, onboarding. Each has a marked extension point (`TODO(extension)`).
