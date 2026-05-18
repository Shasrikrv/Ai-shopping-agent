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

Requires `OPENAI_API_KEY` in `.env.local`. The app will not function without it.

## Architecture

This is a Next.js 16 App Router application with a single feature: an AI-powered product search agent.

**Request flow:**

```
app/page.tsx  →  POST /api/shop  →  lib/agent.ts  →  lib/ai.ts  →  OpenAI API
  (UI)             (route.ts)       (orchestration)    (AI calls)
```

**Agent pipeline in `lib/agent.ts`** (`shoppingAgent(query)`):
1. Fetch ~100 products from `dummyjson.com/products?limit=100`, mapped to an internal shape. The `battery` field is **simulated** (random 5–15 days) — it is not real product data.
2. `aiFilterProducts` — AI trims to relevant products; only sends the **first 20** products to stay within token budget. Falls back to first 5 on JSON parse failure.
3. `aiRankProducts` — AI sorts filtered products best-to-worst for the query.
4. Currently returns the top 5 ranked products directly. The `aiExplainProduct` step (parallel `Promise.all` explanations for top pick + alternatives) is **commented out** in the active pipeline.

All three AI functions are in `lib/ai.ts` and use `gpt-4.1-mini` via `client.responses.create()` — this is the **OpenAI Responses API**, not Chat Completions. The response shape differs: text is extracted from `response.output[].content[]`. All prompts use temperature 0.2 and instruct the model to return only raw JSON; each function has a fallback for parse failures.

**`lib/products.ts`** contains a hardcoded smartwatch array that is **not imported anywhere** — the agent fetches live data from dummyjson.

**`project-agent.ts`** is a standalone CLI tool (not part of the Next.js app) that reads local `.ts`/`.tsx`/`.js` files and sends them to a local Ollama instance (llama3) for analysis.

## Styling

Tailwind CSS v4. There is **no `tailwind.config.*` file** — configuration lives in the `@theme inline` block inside `app/globals.css`. PostCSS is configured via `postcss.config.mjs` with `@tailwindcss/postcss`.
