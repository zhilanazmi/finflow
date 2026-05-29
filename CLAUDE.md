# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

- `npm install` - install dependencies.
- `npm run dev` - start Vite dev server.
- `npm run build` - run TypeScript project build and create production bundle.
- `npm run lint` - run ESLint over the repo.
- `npm run preview` - preview production build locally.

There is no test script configured in `package.json`; no single-test command exists yet.

## App architecture

FinFlow is a Vite + React 18 + TypeScript personal finance PWA. Styling uses Tailwind CSS plus global neobrutalist component classes in `src/index.css` (`neo-panel`, `neo-card`, `neo-button`, `neo-input`, etc.). Keep new UI aligned with that visual system instead of adding one-off styles.

`src/main.tsx` registers the PWA service worker via `virtual:pwa-register`, loads global CSS, and mounts `App` in `StrictMode`. PWA manifest and manual chunk splitting live in `vite.config.ts`; heavy dependencies are split into `charts`, `ai`, `supabase`, `icons`, and `vendor` chunks.

`src/App.tsx` is the main shell. It composes providers in this order: `ThemeProvider` → `ToastProvider` → `AuthProvider` → `AppContent`. Auth gates the app: unauthenticated users see `Auth`; authenticated users see the dashboard shell with sidebar, mobile bottom navigation, floating action menu, lazy-loaded sections, chatbot, and toast outlet. Navigation is local state (`activeTab`), not a router.

Core finance state and mutations are centralized in `src/hooks/useBudget.ts`. This hook loads Supabase data for the current user, creates default accounts when missing, maps DB rows into app types, manages local state for transactions/accounts/categories, updates balances when transactions or transfers are added/edited/deleted, and provides report/trend helpers. Prefer extending this hook for finance-domain changes so UI components stay mostly presentational.

Supabase integration lives in `src/lib/supabase.ts` and requires `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. Database schema changes are in `supabase/migrations/`: transactions, categories, accounts, transfer fields, Indonesian default categories, and the `update_account_balance` RPC. RLS policies scope data to `auth.uid()` with default categories shared via `user_id IS NULL`.

Authentication state lives in `src/contexts/AuthContext.tsx` using Supabase Auth. Toasts come from `src/contexts/ToastContext.tsx`; theme state comes from `src/contexts/ThemeContext.tsx`.

AI/chat flow uses Gemini in `src/lib/gemini.ts`. It builds Indonesian FinFlow-specific system context, attaches finance summaries from `src/lib/financeDataProvider.ts`, stores recent chat history in `localStorage`, and falls back to local deterministic responses if `VITE_GEMINI_API_KEY` is missing or Gemini fails. `financeDataProvider` is initialized from `AppContent` after `useBudget` finishes loading and exposes read-only finance summaries for the chatbot.

Shared domain types are in `src/types/index.ts`. Important types include `Transaction` (`income`/`expense`/`transfer`), `Account`, `Category`, `DateRange`, `ReportData`, and `ChatMessage`.

## Product and data notes

- App name/user-facing brand: FinFlow.
- User-facing copy is primarily Indonesian; keep new product copy consistent unless surrounding code is English.
- Transaction amounts are stored as numbers in app state and decimals in Supabase; formatting helpers live in `src/utils/dateUtils.ts`.
- Categories are matched to transactions by category name, so category rename/delete logic must consider existing transactions and reports.
- Account balances are denormalized and updated alongside transaction mutations. Transfer transactions affect both `account_id` and `transfer_to_account_id`.
