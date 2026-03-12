# ExpenseTrack

A modern personal finance tracker built with Next.js 14. Add expenses, visualize spending patterns, and stay on top of your budget.

![Dashboard](https://placehold.co/1200x600/4F46E5/white?text=ExpenseTrack+Dashboard)

## Features

- **Dashboard** — summary cards, daily spending chart, category breakdown pie chart, and recent transactions
- **Expense management** — add, edit, and delete expenses with full form validation
- **Filtering & search** — filter by category, date range, or keyword; sort by date or amount
- **CSV export** — download any filtered view as a spreadsheet
- **Demo data** — pre-loaded with sample expenses on first visit so you can explore immediately
- **Responsive** — works on desktop and mobile

## Stack

- [Next.js 14](https://nextjs.org/) (App Router)
- [TypeScript](https://www.typescriptlang.org/)
- [Tailwind CSS v4](https://tailwindcss.com/)
- [Recharts](https://recharts.org/)
- [Lucide React](https://lucide.dev/)
- `localStorage` for data persistence

## Getting started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
# Production build
npm run build
npm run start
```

## Project structure

```
├── app/                  # Next.js App Router pages
│   ├── page.tsx          # Dashboard
│   └── expenses/page.tsx # Expense list
├── components/
│   ├── dashboard/        # SummaryCards, SpendingChart, CategoryBreakdown, RecentExpenses
│   ├── expenses/         # ExpenseForm, ExpenseList, ExpenseItem
│   ├── layout/           # Sidebar, Header
│   └── ui/               # Modal, Toast
├── hooks/
│   └── useExpenses.ts    # CRUD state + localStorage sync
├── types/
│   └── expense.ts        # Expense type and category definitions
└── utils/                # currency, date, export, storage, seedData
```

## Categories

Food · Transportation · Entertainment · Shopping · Bills · Other
