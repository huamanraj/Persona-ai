# Context Management Approach

This document explains how conversation context is managed in the Persona Agent app — including message history handling, per-persona chat isolation, and the client-server message flow.

---

## 1. Architecture Overview

```
┌──────────────────────────────────────────────────────┐
│                     Client (Browser)                   │
│                                                        │
│  ┌──────────────┐    ┌─────────────────────────────┐  │
│  │  useChat()   │───▶│      chatsRef (in-memory)     │  │
│  │  (AI SDK)    │    │  { hitesh: UIMessage[],       │  │
│  │              │    │    piyush: UIMessage[] }      │  │
│  └──────┬───────┘    └─────────────────────────────┘  │
│         │                                              │
│         │ POST /api/chat                               │
│         │ { messages, persona }                        │
└─────────┼─────────────────────────────────────────────┘
          │
          ▼
┌──────────────────────────────────────────────────────┐
│                   Server (API Route)                    │
│                                                        │
│  1. Rate limit check (20 req/min per IP)               │
│  2. Input length validation (≤ 2000 chars)             │
│  3. Select system prompt based on `persona`            │
│  4. Convert UIMessage[] → ModelMessage[]               │
│  5. streamText() → OpenAI gpt-4o-mini                  │
│  6. Return streaming response (UIMessageStream)        │
└────────────────────────────────────────────────────────┘
```

---

## 2. Message Types & Conversion

### Client-side: `UIMessage[]`
The AI SDK's `useChat` hook manages messages as `UIMessage[]` — a UI-optimized format where each message has:
```typescript
{
  id: string;
  role: "user" | "assistant" | "system";
  parts: UIMessagePart[];  // text, tool calls, files, etc.
}
```

### Server-side: `ModelMessage[]`
The `streamText` function from the AI SDK expects `ModelMessage[]` — a provider-facing format where each message has:
```typescript
{
  role: "user" | "assistant" | "system";
  content: string;  // flat string, not parts array
}
```

### Conversion
The API route uses `convertToModelMessages()` from the `ai` package to transform the UI messages into model messages before passing them to `streamText`:

```typescript
const modelMessages = await convertToModelMessages(messages);
const result = streamText({
  model: openai("gpt-4o-mini-2024-07-18"),
  system: systemPrompt,
  messages: modelMessages,
});
```

---

## 3. Per-Persona Chat Isolation

### Problem
When a user switches from Hitesh to Piyush (or vice versa), the conversation context should switch entirely. Talking to Piyush should not include messages from the Hitesh conversation, and switching back should restore the Hitesh conversation.

### Solution
Two separate chat histories are maintained in memory using a `chatsRef`:

```typescript
const chatsRef = useRef<Record<string, UIMessage[]>>({
  hitesh: [],
  piyush: [],
});
```

### How it works:

#### Saving (on every message update):
```typescript
useEffect(() => {
  chatsRef.current[currentPersonRef.current] = messages;
}, [messages]);
```
This effect runs whenever `messages` changes (new message, streaming update, etc.) and saves the current conversation to the active persona's slot.

#### Switching (on persona change):
```typescript
useEffect(() => {
  if (currentPersonRef.current !== selectedPerson) {
    stop();  // Abort any ongoing stream
    currentPersonRef.current = selectedPerson;
    setMessages(chatsRef.current[selectedPerson] ?? []);  // Load saved chat
  }
}, [selectedPerson, setMessages, stop]);
```
When the user switches persona:
1. Any ongoing stream is aborted (`stop()`)
2. The current person reference is updated
3. The saved chat for the new persona is loaded into `useChat`'s state

#### Clearing (on button click):
```typescript
const handleClearChat = useCallback(() => {
  setMessages([]);
  chatsRef.current[currentPersonRef.current] = [];
}, [setMessages]);
```
The clear button only clears the **currently active** persona's chat. The other persona's history is preserved.

### Limitations
- **In-memory only:** Chat histories are lost on page refresh. They are stored in a `useRef`, not in `localStorage` or a database.
- **Single session:** Each browser tab maintains its own chat state. There is no cross-tab synchronization.
- **Future improvement:** Persist `chatsRef` to `localStorage` or a database for cross-session continuity.

---

## 4. Context Window Management

### Current approach: Full history
The entire conversation history is sent with each request. The `useChat` hook automatically includes all prior messages when calling `sendMessage()`.

### Token budget
- **Model:** gpt-4o-mini supports 128K token context window
- **System prompt:** ~800-1000 tokens per persona
- **Per message:** ~10-200 tokens depending on length
- **Practical limit:** Hundreds of messages before hitting context limits

### Future considerations
For long conversations, the following strategies could be implemented:
1. **Message pruning** — Remove old messages beyond a token threshold
2. **Summarization** — Compress older messages into a summary
3. **Sliding window** — Keep only the last N messages
4. **The AI SDK's `pruneMessages` utility** — Available in the `ai` package for this purpose

Currently, no pruning is implemented since casual conversations rarely exceed the context window.

---

## 5. Request/Response Flow

### Step-by-step:

1. **User types message** in `PromptInputTextarea`
2. **User presses Enter or clicks Send** → `PromptInput` form submits
3. **`handleSubmit` is called** with `{ text, files }`
4. **Frontend validation:** Check text length ≤ 2000 chars
5. **`sendMessage({ text }, { body: { persona } })`** is called
6. **`useChat` sends POST** to `/api/chat` with `{ messages, persona }`
7. **Server receives request:**
   - Rate limit check (20 req/min per IP)
   - Input length validation (≤ 2000 chars)
   - System prompt selection based on `persona`
   - `convertToModelMessages()` transforms UI messages
   - `streamText()` calls OpenAI with system prompt + message history
8. **Server streams response** back via `toUIMessageStreamResponse()`
9. **`useChat` processes stream** and updates `messages` state in real-time
10. **UI re-renders** with streaming text appearing token-by-token

### Error handling:
- **429 (Rate limit):** Error displayed in chat UI
- **400 (Input too long):** Error displayed in chat UI
- **500 (Server error):** Error displayed in chat UI
- **Network errors:** Caught by `useChat` and surfaced via `error` state

---

## 6. Persona Context Switching

Each request includes the `persona` field in the request body:

```typescript
sendMessage(
  { text: message.text },
  { body: { persona: selectedPerson } }
);
```

The server reads this and selects the appropriate system prompt:

```typescript
const validPersona = persona === "piyush" ? "piyush" : "hitesh";
const systemPrompt = getSystemPrompt(validPersona);
```

This means:
- The **system prompt** is always correct for the currently selected persona
- The **message history** is the saved history for that persona
- Switching personas switches **both** the system prompt AND the message history
- The AI model sees a consistent conversation with a single persona
