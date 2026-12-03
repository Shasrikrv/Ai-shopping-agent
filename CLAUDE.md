# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Commands

```bash
npm run dev       # Start dev server at localhost:3000
npm run build     # Production build
npm start         # Serve production build
npm run lint      # ESLint (v9 flat config)

# Optional: analyze project with local Ollama (requires ollama running with llama3)
npx ts-node project-agent.ts "Your question here"
```

There are no tests configured.

## Environment

Create `.env.local` with:
```
ANTHROPIC_API_KEY=...   # Required — used by lib/ai.ts for all AI calls
SITE_PASSWORD=...       # Required — gates access via middleware cookie auth
```

The `openai` package is installed but **unused**. Any `OPENAI_API_KEY` in `.env.local` is a leftover and has no effect.

## Architecture

Next.js 16 App Router application with a single feature: an AI-powered product search agent, protected by password-based middleware auth.

**Request flow:**

```
app/page.tsx  →  POST /api/shop  →  lib/agent.ts  →  lib/ai.ts  →  Anthropic API
  (UI)             (route.ts)       (orchestration)    (AI calls)
```

**Auth flow:**

All routes pass through `middleware.ts`, which checks for an `auth` cookie matching `SITE_PASSWORD`. Unauthenticated requests redirect to `/login`. The `/login` page and `/api/auth` are exempt. `POST /api/auth` validates the password and sets a 7-day httpOnly cookie.

**Agent pipeline in `lib/agent.ts`** (`shoppingAgent(query)`):
1. **Fetch** — query keywords are matched against a hardcoded `CATEGORY_MAP` (22 entries). On match, fetches 30 products from `/products/category/{slug}`; otherwise tries per-keyword search; falls back to all 100 products.
2. `aiFilterProducts` — AI trims to relevant products using **prompt caching** (ephemeral) on the products block; only the first 20 products are sent to stay within token budget. Falls back to first 5 on JSON parse failure.
3. `aiRankProducts` — AI sorts filtered products best-to-worst for the query, also with prompt caching.
4. `aiExplainProduct` — called in parallel (`Promise.all`) for the top pick and each alternative; generates a short explanation per product.
5. Returns `{ topPick, alternatives[] }` with explanations attached.

**AI calls in `lib/ai.ts`:**
- Model: `claude-haiku-4-5-20251001` via `@anthropic-ai/sdk`
- Prompt caching header: `"anthropic-beta": "prompt-caching-2024-07-31"` (5-min TTL)
- All prompts use `temperature: 0` and instruct the model to return only raw JSON
- Max tokens: 1024 (filter/rank), 150 (explain)
- Each function has a JSON parse fallback

**`lib/products.ts`** contains a hardcoded smartwatch array that is **not imported anywhere** — the agent fetches live data from dummyjson.

**`project-agent.ts`** is a standalone CLI tool (not part of the Next.js app) that reads local `.ts`/`.tsx`/`.js` files and sends them to a local Ollama instance (llama3) for analysis.

## Styling

Tailwind CSS v4. There is **no `tailwind.config.*` file** — configuration lives in the `@theme inline` block inside `app/globals.css`. Custom animations (orbs, glass, loading dots, fade-up) are also defined there. PostCSS is configured via `postcss.config.mjs` with `@tailwindcss/postcss`.
