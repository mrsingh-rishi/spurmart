# SpurMart AI Support — API Reference

Base URL: `http://localhost:4000`

---

## REST Endpoints

### `GET /health`

Check server status.

**Response**
```json
{ "ok": true }
```

---

### `POST /chat/message`

Send a message and receive an AI reply (non-streaming, assignment compliance endpoint).

**Request**
```json
{
  "message": "Do you ship to USA?",
  "sessionId": "optional-uuid"
}
```

**Response `200`**
```json
{
  "reply": "Yes — we ship to the USA. USA delivery takes 7–12 business days.",
  "sessionId": "d290f1ee-6c54-4b01-90e6-d701748f0851"
}
```

**Errors**
- `400` — message empty, too long, or sessionId invalid UUID
- `404` — sessionId not found
- `503` — LLM unavailable

---

### `GET /chat/:sessionId/messages`

Retrieve all messages for a conversation session.

**Response `200`**
```json
{
  "sessionId": "d290f1ee-6c54-4b01-90e6-d701748f0851",
  "messages": [
    {
      "id": "a1b2c3d4-...",
      "sender": "user",
      "text": "Do you ship to USA?",
      "createdAt": "2026-06-06T12:00:00.000Z"
    },
    {
      "id": "e5f6g7h8-...",
      "sender": "ai",
      "text": "Yes — we ship to the USA...",
      "createdAt": "2026-06-06T12:00:01.500Z"
    }
  ]
}
```

**Errors**
- `400` — sessionId not a valid UUID
- `404` — session not found (returns empty messages array, not 404)

---

### `POST /chat/session`

Create a new conversation session.

**Response `201`**
```json
{ "sessionId": "d290f1ee-6c54-4b01-90e6-d701748f0851" }
```

---

### `DELETE /chat/:sessionId`

Reset and delete a conversation session (all messages deleted).

**Response `204`** — No content

**Errors**
- `404` — session not found

---

## WebSocket Events (Socket.IO)

Connect to `ws://localhost:4000`.

Optionally pass `sessionId` in auth:
```js
const socket = io('http://localhost:4000', {
  auth: { sessionId: 'existing-session-id' }
});
```

---

### Client → Server

#### `chat:send`

Send a user message and start AI reply stream.

```typescript
{
  sessionId?: string;         // omit on first message; server creates session
  clientMessageId: string;    // UUID v4; used for idempotency
  message: string;            // 1–2000 chars, trimmed
}
```

---

#### `chat:reset`

Reset and delete the conversation.

```typescript
{
  sessionId: string;  // UUID of the session to reset
}
```

---

### Server → Client

#### `chat:ack`

Confirms user message was received and persisted. Also returns the canonical `sessionId`.

```typescript
{
  sessionId: string;
  userMessage: {
    id: string;
    sender: "user";
    text: string;
    createdAt: string;  // ISO 8601
  }
}
```

#### `chat:token`

Streaming AI reply chunk. Append `delta` to the current streaming bubble.

```typescript
{
  sessionId: string;
  messageId: string;  // stable ID for the AI message being streamed
  delta: string;      // new text chunk
}
```

#### `chat:done`

Final AI message after streaming completes and message is persisted.

```typescript
{
  sessionId: string;
  message: {
    id: string;
    sender: "ai";
    text: string;      // complete final text
    createdAt: string;
  }
}
```

#### `chat:error`

Error during message handling. Display inline to the user.

```typescript
{
  sessionId?: string;
  message: string;    // always a user-friendly string, never raw error
}
```

#### `chat:reset:done`

Session was successfully reset.

```typescript
{
  sessionId: string;
}
```

---

## Error Response Format (REST)

All REST errors follow this schema:

```json
{
  "error": "Human-readable message",
  "code": "MACHINE_READABLE_CODE"
}
```

| Code | HTTP Status | Meaning |
|------|-------------|---------|
| `VALIDATION_ERROR` | 400 | Invalid request payload |
| `NOT_FOUND` | 404 | Resource not found |
| `RATE_LIMITED` | 429 | Too many requests |
| `LLM_ERROR` | 503 | AI provider unavailable |
| `INTERNAL_ERROR` | 500 | Unexpected server error |
