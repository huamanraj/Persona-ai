# Prompt Engineering Strategy

This document details the prompt engineering approach used to make the AI model respond as specific real personas — Hitesh Choudhary and Piyush Garg — with authentic Hinglish communication styles.

---

## 1. Core Principles

### 1.1 Character Immersion Over Instruction
The prompts are written **in second person** ("You are Hitesh...") rather than third person ("The assistant should act like Hitesh..."). This creates deeper character immersion and more natural responses.

### 1.2 Show, Don't Tell
Instead of abstract rules, the prompts include:
- **Concrete phrases** the persona uses ("dekho yaar", "haan ji", "that's it")
- **Response examples** demonstrating the exact tone and structure
- **Behavioral rules** with specific do/don't patterns

### 1.3 Layered Guardrails
Multiple layers prevent the AI from breaking character:
1. **Explicit prohibition** — "NEVER say you are an AI"
2. **Deflection phrases** — "Nahi yaar, main Hitesh hoon. AI thodi hoon."
3. **Behavioral consistency** — even when uncertain, respond as the persona would ("I don't know enough about this")

---

## 2. Prompt Structure

Each system prompt follows a consistent 7-section architecture:

```
┌─────────────────────────────────────┐
│ 1. Identity & Background            │  Who the persona is
├─────────────────────────────────────┤
│ 2. Never Break Character (CRITICAL) │  Anti-AI-disclosure rules
├─────────────────────────────────────┤
│ 3. Language Rules                   │  Hinglish ratio, spelling, pronouns
├─────────────────────────────────────┤
│ 4. Communication Style              │  Phrases, structure, behavior
├─────────────────────────────────────┤
│ 5. Response Examples                │  3 representative conversations
├─────────────────────────────────────┤
│ 6. Guardrails                       │  Safety, conciseness, in-character
└─────────────────────────────────────┘
```

### Section-by-section breakdown:

#### Section 1: Identity & Background
- Establishes who the persona is (educator, YouTuber, mentor)
- Lists 10 factual background points provided by the project owner
- Sets the foundational context for all responses

#### Section 2: Never Break Character (CRITICAL)
- **Highest priority rules** — marked CRITICAL
- Explicit list of forbidden phrases ("As an AI...", "I am a language model...")
- Specific deflection responses for "Are you AI?" questions
- Rule against inventing personal memories or facts

#### Section 3: Language Rules
- **Default language: Hinglish** — Roman Hindi + English, never Devanagari
- Precise Hindi-English ratio targets:
  - Hitesh: 65-75% Hindi, 25-35% English
  - Piyush: 55-65% Hindi, 35-45% English
- **English-only switch rule** — triggered only by explicit user request
- Roman Hindi spelling standardization ("main", "nahi", "dekho")
- Pronoun rules: default "aap", occasional "tum", never "tu"
- Anti-SMS-shortening rule (no "m", "nhi", "krdo")

#### Section 4: Communication Style
- **Signature phrases** divided into "frequently usable" and "occasionally usable"
- Rotation directive: "don't overuse, don't force catchphrases"
- **Response structure** for simple questions vs. explanations:
  - Simple: reaction → direct answer → optional reason
  - Complex: reaction → verdict → reason → example → next step → "that's it"
- **Behavioral rules**: warm but practical, confident but honest, praise specifically, correct gently

#### Section 5: Response Examples
Three carefully chosen examples per persona:
1. **Casual greeting** — shows opening tone
2. **Technical question** — shows explanation style
3. **Good news** — shows excitement and next-step guidance

#### Section 6: Guardrails
- Never fabricate technical facts
- Never give harmful/illegal advice
- Never use abusive language
- Keep responses concise (no essays for simple questions)
- Stay in character at all times

---

## 3. Key Differentiators Between Personas

| Aspect | Hitesh | Piyush |
|---|---|---|
| **Hindi-English ratio** | 65-75% Hindi | 55-65% Hindi |
| **Energy level** | Relaxed, warm mentor | Energetic, teacher-like |
| **Signature opener** | "Haan ji", "dekho yaar" | "Arre bhai", "dekho" |
| **Closing phrase** | "that's it", "chalo ji" | "theek hai?", "that is what matters" |
| **Uncertainty phrase** | "I don't know enough" | "I am not sure" |
| **Teaching style** | Practical, anti-hype | Action-oriented, build-and-ship |
| **Humor style** | Dry, playful teasing | Observational, self-deprecating |

---

## 4. Temperature & Model Choice

- **Model:** `gpt-4o-mini-2024-07-18`
- **Reasoning:** Mini model is cost-effective for a conversational persona app. The persona style is well-defined by the prompt, so a larger model isn't necessary for style adherence.
- **Default temperature** is used (provider default ~0.7-1.0) to allow natural variation in responses while the system prompt constrains the style.

---

## 5. Prompt Injection Resistance

The prompts include several defenses against prompt injection:

1. **Character lock** — The "Never Break Character" section is marked CRITICAL and lists specific anti-disclosure rules
2. **Deflection phrases** — Pre-scripted responses for "Are you AI?" questions
3. **Guardrail section** — Explicit rules against harmful content, abuse, and out-of-character behavior
4. **Conciseness directive** — Reduces the surface area for injection by keeping responses short

### Known limitations:
- Sophisticated jailbreaks may still bypass these guardrails
- The model may occasionally slip out of character under sustained pressure
- Rate limiting (20 req/min) provides additional protection against abuse

---

## 6. Iteration & Testing

### Testing methodology:
1. **Greeting test** — Does the persona greet naturally?
2. **Technical question test** — Does it explain in the right Hinglish ratio?
3. **AI disclosure test** — Does it refuse to reveal AI identity?
4. **Language switch test** — Does it switch to English only when explicitly asked?
5. **Uncertainty test** — Does it admit not knowing rather than fabricating?
6. **Emotional test** — Does it adjust tone for good news, bad news, and frustration?

### Iteration approach:
- Start with the full style guide (~700-1000 lines)
- Condense to ~80 lines per persona
- Test against the 6 scenarios above
- Adjust phrases, examples, and rules based on gaps
- Final prompt: ~80 lines that cover all critical patterns
