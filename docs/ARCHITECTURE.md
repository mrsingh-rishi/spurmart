# SpurMart AI Support — Architecture

## Overview

SpurMart AI Support is a monorepo (Turborepo + pnpm) with a clear separation between the Next.js frontend and the Node.js API server. The API server handles both REST and WebSocket (Socket.IO) traffic.

## System Diagram

```mermaid
graph TD
    subgraph Browser["Browser (Next.js 15)"]
        W[Web App<br/>localhost:3000]
    end

    subgraph API["API Server (Fastify + Socket.IO)<br/>localhost:4000"]
        H[HTTP Routes]
        S[Socket.IO Server]
        CS[Chat Service]
        LS[LLM Service]
        PS[Prompt Service]
        KS[Knowledge Service]
    end

    subgraph DB["Storage"]
        PG[(PostgreSQL<br/>via Prisma)]
        RD[(Redis<br/>optional)]
    end

    subgraph EXT["External"]
        OA[OpenAI API]
    end

    W -- "REST\nGET /chat/:id/messages\nPOST /chat/message\nPOST /chat/session\nDELETE /chat/:id" --> H
    W -- "WebSocket\nchat:send\nchat:reset" --> S
    S -- "chat:ack\nchat:token\nchat:done\nchat:error\nchat:reset:done" --> W

    H --> CS
    S --> CS
    CS --> LS
    CS --> PS
    CS --> KS
    CS --> PG
    LS --> OA
    S -- "Socket.IO rooms" --> RD
```

## Package Structure

```
spurmart/
├── apps/
│   ├── web/          Next.js 15 App Router — landing page + chat demo
│   └── api/          Fastify + Socket.IO — REST + realtime backend
├── packages/
│   ├── shared/       Zod schemas, socket event types, shared DTOs
│   ├── database/     Prisma schema, client singleton, seed script
│   └── config/       Shared tsconfig + eslint configs
```

## Request Flow

### WebSocket (primary path)
```
User types → Composer → useChatSocket.send()
  → socket.emit('chat:send', { sessionId, clientMessageId, message })
  → chat.socket.ts handler
  → chat.service.ts orchestrator
    → getOrCreateConversation()     [DB]
    → saveUserMessage()             [DB]
    → socket.emit('chat:ack')       [→ browser]
    → getStoreKnowledge()           [DB cache]
    → getRecentHistory()            [DB]
    → buildSystemPrompt()
    → llm.streamReply()             [→ OpenAI]
      → for each chunk:
          socket.emit('chat:token') [→ browser, appended to streaming bubble]
    → finalizeAiMessage()           [DB]
    → socket.emit('chat:done')      [→ browser]
```

### REST (assignment compliance path)
```
POST /chat/message → chatRoutes → handleRestChatSend → chat.service → OpenAI → response
```

## Key Design Decisions

| Decision | Rationale |
|----------|-----------|
| Fastify over Express | Lower overhead, native TypeScript, schema-based validation |
| Socket.IO over raw WebSocket | Built-in rooms, reconnection, fallback to polling |
| Prisma ORM | Type-safe queries, schema-first migrations, easy seeding |
| LLM provider abstraction | Swap OpenAI for Anthropic/Gemini without touching service layer |
| In-process FAQ cache (5 min TTL) | Avoids DB roundtrip on every message; trivially invalidated |
| `clientMessageId` idempotency | Prevents duplicate messages on socket retry / double-click |
| History cap at 10 messages | Controls LLM token cost; enough context for customer support |
