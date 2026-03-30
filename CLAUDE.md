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
- `app/layout.tsx` — root layout, JetBrains Mono font (latin + vietnamese subsets), dark bg
- `app/globals.css` — terminal theme CSS (scanlines, blink, progress bar, scrollbar, animations)
- `app/lib/prompts.ts` — all LLM prompt logic: types, prompt builders, placeholder helpers

## Modes
The app has two modes, selectable via tabs in the header. Each mode keeps its own isolated conversation history.

### Normal mode
- Direct chat: user input is sent as-is to the LLM
- Accent color: matrix green `#00ff41`

### Teacher mode
- Five function buttons appear above the input: **REWRITE**, **DICT**, **TOEIC**, **GRAMMAR**, **TRANSLATE**
- The active function wraps user input in a structured prompt before sending to the LLM
- Accent color: amber/gold `#ffcc00` — the entire UI shifts color when Teacher mode is active
- Message labels show the active function: `[ USER // REWRITE ]`, `[ SYS // TRANSLATE ]`
- SYS message left border color varies per function (defined in `FN_BORDER` in `page.tsx`)
- All prompt templates live in `app/lib/prompts.ts`

### Adding a new mode
1. Add the mode to the `Mode` union in `app/lib/prompts.ts`
2. Add an entry to `MODE_CONFIG` and `MODE_ACCENT` in `app/page.tsx`
3. Add an entry to the `histories` initial state in `app/page.tsx`
4. Add a case to `renderModeInputExtras`, `buildApiMessage`, and `getPlaceholder` (switch-based)

## UI — Robotic Terminal Style
- Monospace font (JetBrains Mono) throughout — chosen for full Vietnamese glyph coverage
- Dark background `#0a0a0a`
- Accent color is mode-driven via CSS custom property `--accent` (injected as inline style on root div)
  - Normal: `#00ff41` | Teacher: `#ffcc00`
  - All accent-colored elements use `var(--accent)` / `var(--accent-bg)` — do NOT hardcode hex
- CRT scanline overlay via `.scanlines::before` pseudo-element
- Messages are rectangular blocks with colored left-border accent:
  - `[ USER ]` — right-aligned, accent left border
  - `[ SYS ]` — left-aligned, muted gray border (or per-function color in Teacher mode), response time inline
- Loading state: `PROCESSING` with glow-pulse + repeating progress bar
- Empty state: blinking `_` cursor with `> AWAITING INPUT`
- Input bar: terminal prompt with `>_` prefix, SEND button inverts on hover; auto-focuses on load and mode switch
- Char counter: zero-padded `CHARS: 0023 / 2000`, blinks `!! LIMIT REACHED` at max
- Length validation applies to raw user input only — not the wrapped prompt sent to the LLM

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
