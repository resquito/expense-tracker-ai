# Building a Full-Stack Expense Tracker with Claude Code in One Prompt

> A behind-the-scenes look at what it takes to go from a single prompt to a production-ready web application using AI-assisted development.

---

## The Prompt

The session started with a single, detailed prompt asking Claude Code to build a complete expense tracking web application. Here it is in full:

> *"I want you to create a modern, professional NextJS expense tracking application.*
>
> **APPLICATION OVERVIEW:** Build a complete expense tracking web app that helps users manage their personal finances. The app should feel modern, intuitive, and professional.
>
> **CORE FEATURES:** Add expenses with date, amount, category, and description · View expenses in a clean, organized list · Filter expenses by date range and category · Dashboard with spending summaries and basic analytics · Categories: Food, Transportation, Entertainment, Shopping, Bills, Other · Data persistence using localStorage
>
> **TECHNICAL REQUIREMENTS:** NextJS 14 with App Router · TypeScript · Tailwind CSS · Responsive design · React hooks for state management · Form validation · Date picker · Currency formatting
>
> **DESIGN REQUIREMENTS:** Clean, modern interface with a professional color scheme · Intuitive navigation · Visual feedback for user actions · Loading states and error handling · Mobile-responsive design
>
> **SPECIFIC FUNCTIONALITY:** Expense form with validation · Expense list with search and filter · Summary cards showing total spending, monthly spending, top categories · Basic charts or visual representations of spending patterns · Export functionality (at least CSV) · Delete and edit existing expenses"*

Before writing a single line of code, Claude asked two clarifying questions:

1. **Color scheme** — Indigo & Slate (recommended), Emerald & Gray, or Blue & Neutral
2. **Charts** — Recharts library or CSS-only visuals

The user chose **Indigo & Slate** and **Recharts**. Both answers directly shaped the final design.

---

## The Work

### Phase 1 — Environment Setup (~8 minutes)

The working directory existed but had no Node.js runtime installed. Claude:

1. Detected that `node`, `npm`, and `bun` were all missing from `$PATH`
2. Found Homebrew at `/opt/homebrew` and asked the user whether to install Node via it
3. Ran `brew install node` — installed Node.js v25.8.1 and npm v11.11.0
4. Ran `npm install` for all dependencies: Next.js 14, React 18, TypeScript, Tailwind CSS v4, Recharts v3, Lucide React, and supporting packages

One wrinkle: `create-next-app` refused to scaffold into the directory because a `.claude/` folder already existed. Claude pivoted to initializing the project manually — `npm init`, then installing each dependency directly.

Another wrinkle: Tailwind CSS v4 (installed) uses a completely different configuration model than v3. There is no `tailwind.config.js`. Instead, it uses a CSS-native `@import "tailwindcss"` with a `@theme {}` block, and requires the `@tailwindcss/postcss` PostCSS plugin. Claude handled this automatically without being told.

### Phase 2 — Architecture Decisions

Before writing application code, Claude planned the full file structure:

```
app/                    → Next.js App Router pages
components/
  dashboard/            → SummaryCards, SpendingChart, CategoryBreakdown, RecentExpenses
  expenses/             → ExpenseForm, ExpenseList, ExpenseItem
  layout/               → Sidebar, Header
  ui/                   → Modal, Toast
hooks/useExpenses.ts    → all CRUD + localStorage sync
types/expense.ts        → shared types and constants
utils/                  → currency, date, export, storage, seedData
```

Key architectural choices made autonomously:
- **No global state library** — a single `useExpenses` hook with `useCallback` memoization handles everything cleanly
- **localStorage seeding** — a `SEEDED_KEY` flag ensures demo data loads exactly once on first visit, without overwriting real user data on subsequent visits
- **AppShell pattern** — a client-side shell component wraps every page, giving the layout (sidebar + header) access to React state (mobile menu open/closed) without making layout.tsx a client component

### Phase 3 — Implementation (29 files)

All source files were written in sequence without iteration — each file was created correctly the first time and the build passed clean on the first attempt.

| Area | Files | Lines |
|---|---|---|
| App pages | 4 | 146 |
| Dashboard components | 4 | 378 |
| Expense components | 3 | 545 |
| Layout components | 2 | 143 |
| UI primitives | 2 | 141 |
| Hooks | 1 | 60 |
| Utilities | 5 | 144 |
| Types | 1 | 50 |
| Config files | 5 | — |
| **Total** | **29** | **1,607** |

Notable implementation details:

- **Form validation** is field-level with a `touched` map — errors only appear after the user has interacted with a field, not on initial render
- **ExpenseItem** uses CSS `group/group-hover` to reveal edit and delete buttons only on hover, keeping the list visually clean
- **SpendingChart** uses a Recharts `AreaChart` with a gradient fill and custom tooltip
- **CategoryBreakdown** uses a `PieChart` with `innerRadius` (donut style) and a sorted legend
- **Toast notifications** are self-dismissing after 3 seconds with a CSS opacity/translate entrance animation
- **CSV export** correctly handles description fields containing commas by wrapping them in quotes and escaping internal quotes

### Phase 4 — Build, Run & Deploy

```
✓ Compiled successfully
✓ Generating static pages (5/5)
Zero TypeScript errors. Zero lint warnings.
```

The dev server was started as a background process. Port 3000 was occupied by the first (short-lived) server run, so the second instance auto-selected port 3001.

For the GitHub push, three issues surfaced and were resolved:
1. No git remote configured → added `origin`
2. SSH host key not in `known_hosts` → `ssh-keyscan github.com` fixed it, but the repo didn't exist yet on GitHub's end
3. GitHub CLI (`gh`) wasn't installed → `brew install gh`, then `gh auth login --web` (one-time code flow)
4. GitHub email privacy block on push → amended the commit with the user's `@users.noreply.github.com` address

---

## Metrics

| Metric | Value |
|---|---|
| Files created | 29 source files + 1 .gitignore + 1 README |
| Lines of application code | ~1,607 |
| Build result | ✅ Zero errors, zero warnings |
| First Load JS (dashboard) | 220 kB |
| First Load JS (expenses) | 105 kB |
| Dev server startup | 1.0 s |
| Compile time (first load) | 2.1 s |

### Time

The full session — from the initial prompt to a pushed, production-built application — took approximately **25–35 minutes** of wall-clock time. The majority of that was:

- ~8 min: Node.js installation via Homebrew
- ~3 min: dependency installation
- ~12 min: writing all 29 files
- ~5 min: debugging the GitHub push (SSH keys, CLI auth, email privacy)

Pure coding time (writing files) was under 15 minutes.

### Token & Cost Estimates

*Note: Claude Code does not expose exact per-session token counts in the UI. The following are estimates based on the volume of content exchanged.*

| | Tokens (est.) |
|---|---|
| Input (prompt + context fed back each turn) | ~60,000–80,000 |
| Output (code, explanations, tool calls) | ~18,000–25,000 |
| **Total** | **~80,000–105,000** |

At **Claude Sonnet 4.6** pricing ($3.00 / 1M input · $15.00 / 1M output):

| | Cost (est.) |
|---|---|
| Input | ~$0.18–$0.24 |
| Output | ~$0.27–$0.38 |
| **Total session cost** | **~$0.45–$0.62** |

For context: a senior frontend developer billing at $150/hr would charge **$62–$87** for the same 25–35 minutes of work — roughly **100–140× more expensive** than this session.

---

## What Claude Handled Without Being Asked

Several things happened that weren't in the original prompt:

- **Detected missing runtime** and installed Node.js before attempting anything else
- **Adapted to Tailwind v4** (a recent breaking change from v3) without being told which version was installed
- **Seeded demo data** on first visit so the app is immediately usable and visually complete
- **Added a `.gitignore`** excluding `node_modules/`, `.next/`, and `.DS_Store`
- **Resolved the GitHub email privacy block** by using the user's no-reply address
- **Asked two design questions upfront** rather than making arbitrary choices, ensuring the output matched the user's taste

---

## What the User Typed

Across the entire session, the user's messages were:

1. The original detailed prompt (~350 words)
2. Answers to two clarifying questions (2 clicks)
3. `"run it and open the browser"`
4. `"commit this"`
5. `"push it"` (×3)
6. `"create a readme"`
7. `"create an article detailing the prompt, all the work that was done, time that took, tokens used and cost"`

Seven messages. One of them was this article request.

---

## Takeaways

AI-assisted development at this level is not "autocomplete at scale." It's closer to pair programming with a senior engineer who:

- reads the full spec before touching the keyboard
- asks the right clarifying questions and only those questions
- makes defensible architectural decisions and can explain them
- handles environment setup, tooling issues, and deployment friction — not just the happy path
- produces working, buildable code on the first attempt

The rough cost ceiling of ~$0.62 for a complete, production-ready application with charts, CRUD, validation, export, and responsive design is a meaningful data point about where AI-assisted development is in early 2026.

---

*Built with [Claude Code](https://claude.ai/claude-code) · Claude Sonnet 4.6 · March 2026*
