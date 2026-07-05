# Persona Agent

Chat with AI personas of **Hitesh Choudhary** (Chai aur Code) and **Piyush Garg** — coding educators who teach in Hinglish. Built with Next.js, the AI SDK, and OpenAI.

| Link | URL |
|---|---|
| 🚀 Live Demo | <https://your-deployed-link.vercel.app> |
| 📦 GitHub Repo | <https://github.com/your-username/persona-ai-next> |
| 📖 Documentation | <https://your-docs-link> |

The personas respond in authentic Hinglish (Hindi + English), stay in character at all times, and never reveal they are AI. Switch between Hitesh and Piyush to get different teaching styles and advice.

## Features

- **Two personas** — Hitesh Choudhary & Piyush Garg, each with unique communication style
- **Real OpenAI integration** — Powered by `gpt-4o-mini-2024-07-18`
- **Streaming responses** — Token-by-token streaming with loading indicator
- **Per-persona chat history** — Separate conversations saved for each persona, switching preserves both
- **Hinglish by default** — Switches to English only when explicitly requested
- **Character-locked** — Personas never break character or reveal AI identity
- **Rate limiting** — 20 requests/minute per IP (in-memory)
- **Input length limit** — 2000 character max with live counter (frontend + backend)
- **Dark mode** — Dark by default, toggle in the corner
- **Responsive** — Works on mobile, tablet, and desktop
- **Voice input** — Speech-to-text support
- **File attachments** — Drag-and-drop file uploads

## Prerequisites

- **Node.js** 18 or later
- **npm** (or pnpm/yarn/bun)
- An **OpenAI API key** — get one at [platform.openai.com](https://platform.openai.com/api-keys)

## Setup

### 1. Install dependencies

```bash
npm install
```

### 2. Add your OpenAI API key

Create a `.env.local` file in the project root:

```bash
cp .env.local.example .env.local
```

Or create it manually:

```env
OPENAI_API_KEY=sk-your-api-key-here
```

> **Important:** Never commit your API key to git. The `.env.local` file is gitignored by default.

### 3. Run the development server

```bash
npm run dev
```

### 4. Open the app

Navigate to [http://localhost:3000](http://localhost:3000)

## How to Use

1. **Select a persona** — Click the avatar/name button in the input toolbar to switch between Hitesh and Piyush
2. **Start chatting** — Type your question in Hinglish or English and press Enter
3. **Switch personas** — Switch anytime; both chat histories are saved independently
4. **Clear chat** — Click the eraser icon (top-left) to clear the current persona's chat
5. **Toggle theme** — Click the sun/moon icon (top-right) to switch between dark and light mode
6. **Voice input** — Click the microphone icon to speak your message

## Project Structure

```
persona/
├── src/
│   ├── app/
│   │   ├── api/chat/route.ts    # OpenAI proxy API route
│   │   ├── globals.css          # Global styles + scrollbar + dark mode
│   │   ├── layout.tsx           # Root layout + fonts + metadata
│   │   └── page.tsx             # Home page (renders Chatbot)
│   ├── components/
│   │   ├── ai-elements/         # AI Elements component library
│   │   ├── ui/                  # shadcn/ui components
│   │   └── chatbot.tsx          # Main chatbot component
│   └── lib/
│       ├── prompts.ts           # System prompts for both personas
│       ├── rate-limit.ts        # In-memory rate limiter (20 req/min)
│       └── utils.ts             # Utility functions
├── docs/                        # Documentation
│   ├── persona-data.md          # How persona data was collected
│   ├── prompt-engineering.md    # Prompt engineering strategy
│   ├── context-management.md    # Context management approach
│   └── sample-conversations.md  # Sample conversations for both personas
├── hitesh.md                    # Raw style analysis: Hitesh
├── piyush.md                    # Raw style analysis: Piyush
├── next.config.ts               # Next.js config (image remote patterns)
└── package.json
```

## Configuration

### Environment Variables

| Variable | Description | Required |
|---|---|---|
| `OPENAI_API_KEY` | Your OpenAI API key | Yes |

### Rate Limiting

- **Limit:** 20 requests per minute per IP
- **Storage:** In-memory (resets on server restart)
- **Location:** `src/lib/rate-limit.ts`

### Input Length Limit

- **Max characters:** 2000 per message
- **Frontend:** Native `maxLength` + live counter (appears at 80% usage)
- **Backend:** Validated in API route, returns 400 if exceeded

### Model

- **Model:** `gpt-4o-mini-2024-07-18`
- **Provider:** OpenAI via `@ai-sdk/openai`
- **Streaming:** Yes, via `streamText` + `toUIMessageStreamResponse`

## Documentation

- [Persona Data Collection](docs/persona-data.md) — How persona data was collected and prepared
- [Prompt Engineering Strategy](docs/prompt-engineering.md) — How system prompts are structured
- [Context Management](docs/context-management.md) — How chat context and per-persona state works
- [Sample Conversations](docs/sample-conversations.md) — Example conversations for both personas

## Tech Stack

- **Framework:** [Next.js 16](https://nextjs.org) (App Router, Turbopack)
- **AI SDK:** [Vercel AI SDK](https://ai-sdk.dev) (`ai` + `@ai-sdk/react` + `@ai-sdk/openai`)
- **UI Components:** [AI Elements](https://www.npmjs.com/package/ai-elements) + [shadcn/ui](https://ui.shadcn.com/)
- **Styling:** [Tailwind CSS 4](https://tailwindcss.com)
- **Font:** [Inter](https://fonts.google.com/specimen/Inter) (sans) + [Geist Mono](https://vercel.com/font) (code)
- **Icons:** [Lucide React](https://lucide.dev)
- **Notifications:** [Sonner](https://sonner.emilkowal.ski)

## Available Scripts

```bash
npm run dev      # Start development server
npm run build    # Create production build
npm run start    # Start production server
npm run lint     # Run ESLint
```

## Deployment

### Vercel (recommended)

1. Push your code to a GitHub repository
2. Import the repo at [vercel.com/new](https://vercel.com/new)
3. Add `OPENAI_API_KEY` in the Environment Variables section
4. Deploy

### Other platforms

This is a standard Next.js app. Deploy to any platform that supports Next.js:
- Set the `OPENAI_API_KEY` environment variable
- Run `npm run build` then `npm run start`

## Security Notes

- The OpenAI API key is **server-side only** — never exposed to the client
- Rate limiting prevents abuse (20 req/min per IP)
- Input length is validated on both frontend and backend (2000 chars max)
- System prompts include guardrails against AI identity disclosure and harmful content

## License

This project is for educational purposes.
