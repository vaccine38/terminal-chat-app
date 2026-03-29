# Project: Simple Chat App

A Next.js 16 (App Router) chat application. User types a message, it hits a Groq-hosted LLM via the OpenAI-compatible API, and the response is displayed with response time.

## Stack
- Next.js 16 (App Router) — read `node_modules/next/dist/docs/` before writing any Next.js code
- React 19
- Tailwind CSS v4
- TypeScript

## Architecture
- `app/page.tsx` — client component, full chat UI (terminal robotic style)
- `app/api/chat/route.ts` — POST route handler, proxies to Groq, validates input
- `app/layout.tsx` — root layout, Geist Mono font, dark bg
- `app/globals.css` — terminal theme CSS (scanlines, blink, progress bar, scrollbar)

## UI — Robotic Terminal Style
- Monospace font (Geist Mono) throughout
- Dark background `#0a0a0a`, accent color `#00ff41` (matrix green)
- CRT scanline overlay via `.scanlines::before` pseudo-element
- Messages are rectangular blocks with colored left-border accent:
  - `[ USER ]` — right-aligned, bright green left border
  - `[ SYS ]` — left-aligned, muted gray left border, response time inline
- Loading state: `PROCESSING` with glow-pulse + repeating progress bar
- Empty state: blinking `_` cursor with `> AWAITING INPUT`
- Input bar: terminal prompt with `>_` prefix, SEND button inverts on hover
- Char counter: zero-padded `CHARS: 0023 / 2000`, blinks `!! LIMIT REACHED` at max
- To swap accent color: find-replace `#00ff41` in `page.tsx` and update `--terminal-accent` in `globals.css`

## Config — `.env.local`
```
OLLAMA_BASE_URL=https://api.groq.com/openai
OLLAMA_MODEL=llama-3.1-8b-instant
GROQ_API_KEY=gsk_...
NEXT_PUBLIC_MAX_MESSAGE_LENGTH=2000
```
All are read at runtime. Change model or URL here without touching code.

## AI / Groq
- Uses the OpenAI-compatible endpoint: `POST /v1/chat/completions`
- Auth via `Authorization: Bearer <GROQ_API_KEY>` header (server-side only)
- No streaming — full response returned as JSON
- API route validates: type check, empty check, length check (returns 400 on fail)

## Dev
```bash
npm run dev   # starts on http://localhost:3000
```
