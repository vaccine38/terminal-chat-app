# Terminal Chat — PoC

A minimal chat app with a CRT terminal UI, powered by [Groq](https://groq.com) and built with Next.js 16.

## Stack

- Next.js 16 (App Router)
- React 19
- Tailwind CSS v4
- Groq API (OpenAI-compatible)

## Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Create `.env.local`:
   ```
   OLLAMA_BASE_URL=https://api.groq.com/openai
   OLLAMA_MODEL=llama-3.1-8b-instant
   GROQ_API_KEY=gsk_...
   NEXT_PUBLIC_MAX_MESSAGE_LENGTH=2000
   ```
   Get a free API key at [console.groq.com](https://console.groq.com).

3. Run the dev server:
   ```bash
   npm run dev
   ```

Open [http://localhost:3000](http://localhost:3000).

## Deploy

Deploy to Vercel — add the env vars from `.env.local` in the Vercel dashboard under Settings → Environment Variables.
