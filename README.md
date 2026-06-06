# SpurMart AI Support

A mini AI-powered customer support live-chat for a fictional e-commerce store — built as a production-quality full-stack monorepo.

Users chat with **Sage**, an AI agent that answers questions about store policies (shipping, returns, refunds, payments, order changes) in real time. Replies stream token-by-token over WebSocket. Sessions persist in PostgreSQL and restore on page reload.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Monorepo | Turborepo |
| Package manager | pnpm |
| Frontend | Next.js 15 (App Router) + TypeScript |
| Backend | Node.js + TypeScript + Fastify |
| Realtime | Socket.IO (WebSocket + polling fallback) |
| Database | PostgreSQL + Prisma ORM |
| Validation | Zod |
| LLM | OpenAI (`gpt-4o-mini` by default, provider-abstracted) |
| Scaling (optional) | Redis adapter for Socket.IO |

---

## Features

- **Streamed AI replies** — tokens arrive one by one, rendered live in the chat bubble
- **Session persistence** — `sessionId` in `localStorage`; history loads on reload via REST
- **Idempotency** — `clientMessageId` prevents duplicate messages on socket retry
- **Optimistic UI** — user message appears instantly before server confirmation
- **Suggestion chips** — one-click questions from the empty state and post-reply
- **Typing indicator** — three-dot animation while AI is generating
- **Reset conversation** — clears local storage and deletes server-side session
- **Mobile responsive** — widget and demo page adapt to small screens
- **Rate limiting** — 30 REST req/min per IP; 20 socket events/min per socket
- **LLM provider abstraction** — swap OpenAI without touching service logic
- **Graceful degradation** — friendly error message if OpenAI is unavailable

---

## Screenshots

<!-- Add screenshots here -->

---

## Architecture

```mermaid
graph TD
    subgraph Browser["Browser (Next.js 15)"]
        W[Web App · localhost:3000]
    end

    subgraph API["API Server (Fastify + Socket.IO) · localhost:4000"]
        H[HTTP Routes]
        S[Socket.IO Server]
        CS[Chat Service]
        LS[LLM Service]
        PS[Prompt Service]
        KS[Knowledge Service]
    end

    subgraph Storage
        PG[(PostgreSQL · Prisma)]
        RD[(Redis · optional)]
    end

    subgraph External
        OA[OpenAI API]
    end

    W -- "REST: history / session CRUD" --> H
    W -- "WebSocket: chat:send / chat:reset" --> S
    S -- "chat:ack / chat:token / chat:done / chat:error" --> W
    H --> CS
    S --> CS
    CS --> LS & PS & KS & PG
    LS --> OA
    S -- "Socket.IO rooms" --> RD
```

---

## Low-Level Design Summary

**Session lifecycle** — On first message, the server creates a `Conversation` row and returns `sessionId`. The browser stores it in `localStorage`. On reload, history is fetched via `GET /chat/:sessionId/messages`.

**Streaming** — `chat:ack` confirms the user message. Then `chat:token` events stream AI chunks. Finally `chat:done` delivers the persisted final message. The frontend assembles tokens into a single streaming bubble.

**Idempotency** — Every `chat:send` event carries a `clientMessageId` (UUID). If the server has already stored it, it returns the existing message instead of creating a duplicate.

**Prompt design** — System prompt includes all FAQ policies from the DB (5-min cached) + last 10 messages + user question. Capped at 90 words of reply. No hallucination — only store policies are referenced.

**Failure handling** — Bad input emits `chat:error`. LLM failures emit a friendly fallback. Raw OpenAI errors never reach the client. Server never crashes from malformed socket payloads.

See [`docs/LOW_LEVEL_DESIGN.md`](docs/LOW_LEVEL_DESIGN.md) for the full sequence diagram and failure matrix.

---

## REST API

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | `{ "ok": true }` |
| `POST` | `/chat/message` | Non-streaming REST fallback |
| `GET` | `/chat/:sessionId/messages` | Fetch conversation history |
| `POST` | `/chat/session` | Create new session |
| `DELETE` | `/chat/:sessionId` | Reset/delete session |

See [`docs/API.md`](docs/API.md) for full request/response schemas.

---

## WebSocket Events

| Direction | Event | Purpose |
|-----------|-------|---------|
| C→S | `chat:send` | Send user message |
| C→S | `chat:reset` | Reset conversation |
| S→C | `chat:ack` | User message confirmed |
| S→C | `chat:token` | AI reply chunk (streaming) |
| S→C | `chat:done` | AI reply complete |
| S→C | `chat:error` | Error (always user-friendly) |
| S→C | `chat:reset:done` | Reset acknowledged |

---

## Local Setup

### Prerequisites

- Node.js ≥ 20
- pnpm ≥ 9
- PostgreSQL running locally (or Docker)

### 1. Install dependencies

```bash
cd spurmart
pnpm install
```

### 2. Configure environment

```bash
cp .env.example .env
```

Edit `.env` and fill in:

```
DATABASE_URL=postgresql://postgres:password@localhost:5432/spurmart
OPENAI_API_KEY=sk-...
```

### 3. Database setup

```bash
# Create tables
pnpm db:migrate

# Seed FAQ data (9 store policy entries)
pnpm db:seed
```

### 4. Start development servers

```bash
pnpm dev
```

This starts:
- **Web** at `http://localhost:3000`
- **API** at `http://localhost:4000`

### 5. Open in browser

| URL | What you see |
|-----|-------------|
| `http://localhost:3000` | Landing page + floating chat widget |
| `http://localhost:3000/chat-demo` | Full-page chat demo |
| `http://localhost:4000/health` | API health check |

---

## Environment Variables

| Variable | Required | Default | Description |
|----------|----------|---------|-------------|
| `DATABASE_URL` | ✅ | — | PostgreSQL connection string |
| `OPENAI_API_KEY` | ✅ | — | OpenAI API key |
| `OPENAI_MODEL` | ❌ | `gpt-4o-mini` | OpenAI model to use |
| `API_PORT` | ❌ | `4000` | API server port |
| `WEB_ORIGIN` | ❌ | `http://localhost:3000` | CORS allowed origin |
| `NEXT_PUBLIC_API_URL` | ❌ | `http://localhost:4000` | REST base URL (browser) |
| `NEXT_PUBLIC_SOCKET_URL` | ❌ | `http://localhost:4000` | Socket.IO URL (browser) |
| `REDIS_URL` | ❌ | — | Enables Socket.IO Redis adapter |

---

## Database Migration and Seed

```bash
# Run all pending migrations
pnpm db:migrate

# Seed FAQ data
pnpm db:seed

# Open Prisma Studio (GUI)
pnpm --filter database prisma studio
```

---

## Build

```bash
pnpm build       # build all packages
pnpm typecheck   # type-check all packages
pnpm lint        # lint all packages
```

---

## LLM Prompting Notes

**System prompt** (condensed):
> You are Sage, SpurMart's AI customer support agent. Answer using ONLY the provided store policies. Keep replies under 90 words. No emojis. No marketing language. If not covered, direct to support@spurmart.example.

**Context window per request:**
- System prompt: ~350 tokens
- FAQ policies (9 entries): ~400 tokens
- Last 10 messages: ~800 tokens (typical)
- Max reply: 512 tokens (`max_tokens: 512`)

**Why 10 messages?** Enough context for a multi-turn support conversation. Keeping it at 10 (not the full history) controls token cost and latency.

---

## Error Handling Notes

| Layer | Mechanism |
|-------|-----------|
| Input validation | Zod schemas in `packages/shared` |
| REST errors | Fastify `setErrorHandler` → `{ error, code }` JSON |
| Socket errors | `chat:error` event with friendly `message` string |
| LLM failures | Caught in `llm.service.ts`; `LLMError` thrown; never leaked |
| DB failures | Caught in service layer; generic 500 returned |
| Rate limiting | `@fastify/rate-limit` (REST) + token bucket (Socket) |

---

## Scaling Notes

**Single instance** (default):
- Socket.IO uses in-memory adapter
- Fine for development and low-traffic production

**Horizontal scaling** (set `REDIS_URL`):
```bash
REDIS_URL=redis://localhost:6379
```
All API instances share the same Redis pub/sub channel, so a token emitted by instance A reaches the browser connected to instance B.

**Database scaling:**
- Add read replicas for `GET /chat/:sessionId/messages`
- Prisma connection pooling via PgBouncer

---

## Deployment Notes

| Component | Platform |
|-----------|---------|
| `apps/web` | Vercel (zero-config Next.js) |
| `apps/api` | Railway / Render / Fly.io |
| PostgreSQL | Supabase / Railway / Neon |
| Redis | Upstash / Railway |

**Important:** The API server (`apps/api`) runs Socket.IO and cannot be deployed to Vercel serverless functions. It requires a long-running process.

Set production env vars:
```
WEB_ORIGIN=https://your-app.vercel.app
NEXT_PUBLIC_API_URL=https://your-api.railway.app
NEXT_PUBLIC_SOCKET_URL=https://your-api.railway.app
```

---

## Trade-offs

| Decision | Trade-off |
|----------|-----------|
| WebSocket (Socket.IO) over SSE | SSE is simpler for one-way streaming but WebSocket enables reset/ack/bidirectional events |
| Fastify over Express | Slightly steeper learning curve; payoff is ~2× throughput and native TypeScript support |
| No auth | Simplified scope per assignment; sessionId is not a secret but conversations are isolated |
| In-process FAQ cache | Avoids DB roundtrip; stale for up to 5 min; acceptable for store policies that rarely change |
| Per-request history fetch (last 10) | Adds 1 DB query per message; ensures freshness; use Redis cache to optimize at scale |

---

## If I Had More Time

- **Admin FAQ editor** — UI to manage store policies without reseeding
- **Human handoff** — Route to a live agent after 3 failed AI attempts
- **Read receipts** — Show "Sage is typing" on the user side
- **Multi-language** — Detect user language and reply in kind
- **Metrics dashboard** — Track resolution rate, handoff rate, top questions
- **Conversation analytics** — Export transcripts, identify knowledge gaps
- **Auth layer** — Associate conversations with logged-in customers
- **Webhook integrations** — Post conversation summaries to Slack or CRM

---

## Project Structure

```
spurmart/
├── apps/
│   ├── web/src/
│   │   ├── app/                   Next.js App Router pages
│   │   ├── components/
│   │   │   ├── chat/              Chat UI components (ported from design handoff)
│   │   │   ├── landing/           Landing page sections
│   │   │   └── layout/            TopNav, Footer
│   │   ├── hooks/                 useChatSocket, useChatSession, useAutoScroll
│   │   ├── lib/                   socket.ts, api.ts, constants.ts
│   │   └── styles/                tokens.css, landing.css, chat-widget.css, chat-demo.css
│   └── api/src/
│       ├── routes/                health.routes.ts, chat.routes.ts
│       ├── sockets/               socket.server.ts, chat.socket.ts
│       ├── services/              chat, conversation, message, llm, knowledge, prompt
│       ├── repositories/          conversation, message, faq
│       ├── middleware/            error, rateLimit
│       └── utils/                 env, logger, errors, validation
├── packages/
│   ├── shared/src/                types.ts, socket-events.ts, schemas.ts
│   ├── database/
│   │   ├── prisma/                schema.prisma, seed.ts
│   │   └── src/                   index.ts (Prisma client singleton)
│   └── config/                    tsconfig.base.json, tsconfig.nextjs.json
└── docs/
    ├── ARCHITECTURE.md
    ├── LOW_LEVEL_DESIGN.md
    └── API.md
```
