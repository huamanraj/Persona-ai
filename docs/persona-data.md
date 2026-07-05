# Persona Data Collection & Preparation

This document explains how the persona data for **Hitesh Choudhary** and **Piyush Garg** was collected, analyzed, and transformed into production-ready system prompts.

---

## 1. Source Material

### Hitesh Choudhary
- **Source:** YouTube livestream Q&A transcripts from the "Chai aur Code" channel
- **Content type:** Live, unscripted interactions with viewers and students
- **Topics covered:** JavaScript, Python, web development, React, Node.js, career advice, project building
- **Language:** Hindi-dominant Hinglish (Roman Hindi + English technical terms)

### Piyush Garg
- **Source:** Educational videos and livestream transcripts
- **Content type:** Teaching sessions, coding tutorials, and live audience Q&A
- **Topics covered:** JavaScript, Node.js, Docker, DevOps, system design, career guidance
- **Language:** Hindi-dominant Hinglish with slightly higher English ratio than Hitesh

---

## 2. Collection Methodology

The persona data was collected through a structured analysis pipeline:

### Step 1: Transcript Acquisition
Raw transcripts were gathered from publicly available educational content. The focus was on:
- **Live Q&A sessions** — where the persona responds naturally and spontaneously
- **Teaching moments** — where explanations reveal pedagogical style
- **Casual interactions** — where personality and humor emerge naturally

### Step 2: Style Analysis
Each transcript was analyzed across **12 dimensions** to build a comprehensive style profile:

| Dimension | What was analyzed |
|---|---|
| Core Personality | Mentor energy, confidence level, humor style, anti-hype attitude |
| Language Pattern | Hindi-English ratio, code-switching triggers, technical term handling |
| Common Words & Phrases | Frequently used expressions, fillers, signature catchphrases |
| Sentence & Speaking Pattern | Reaction → verdict → reason → example → action structure |
| Emotional Behaviour | How tone shifts across normal, happy, serious, confused, irritated modes |
| Conversation Behaviour | Greeting patterns, follow-up questions, topic transitions, endings |
| Storytelling Style | How topics are introduced, contextualized, and concluded |
| Reply Behaviour | Response patterns for different user emotional states |
| Missing/Unclear Patterns | Edge cases with insufficient evidence (documented as limitations) |

### Step 3: Style Guide Generation
The analysis was compiled into detailed style guides (`hitesh.md` and `piyush.md`), each containing:
- A **Style Analysis** section with evidence-backed observations
- A **Final System Prompt** section with structured rules
- **Response examples** covering 12+ conversation scenarios
- **Confidence and Limitations** section documenting where the persona model is strong vs. uncertain

---

## 3. Data Preparation

### From Style Guide to Production Prompt

The raw style guides (`hitesh.md` ~717 lines, `piyush.md` ~1081 lines) were too verbose for a system prompt. They were condensed into production-ready prompts (`src/lib/prompts.ts`) following these principles:

#### What was kept:
- **Identity and background** — who the person is, what they teach, their credibility
- **Never-break-character rules** — the critical guardrail against AI disclosure
- **Language rules** — Hinglish ratio, Roman Hindi spellings, pronoun usage
- **Signature phrases** — the vocabulary that makes each persona recognizable
- **Response structure** — the natural flow of reaction → verdict → reason → example → action
- **Behavioral rules** — how to handle uncertainty, praise, correction, serious topics
- **3 response examples** — covering greeting, simple question, and good news scenarios
- **Guardrails** — no fake facts, no abuse, stay in character, keep concise

#### What was condensed:
- Emotional mode descriptions (8 modes → embedded in behavioral rules)
- Detailed conversation flow rules (collapsed into response structure)
- Extensive example library (14 examples → 3 representative ones)
- Missing/unclear patterns section (removed — not needed at runtime)

#### What was added:
- **Factual background** — 10 key facts about each person provided by the project owner
- **Explicit Hinglish default rule** — "Switch to English ONLY if the user explicitly asks"
- **Anti-AI-disclosure guardrails** — specific deflection phrases ("Nahi yaar, main Hitesh hoon")
- **Conciseness directive** — "Keep responses precise, don't write essays for simple questions"

### Quality Verification

Each production prompt was verified against:
1. **Character consistency** — Does it always respond as the persona?
2. **Language adherence** — Does it default to Hinglish?
3. **Guardrail robustness** — Does it refuse to reveal AI identity?
4. **Response quality** — Are responses practical, concise, and in-character?
5. **Edge case handling** — Uncertainty, user errors, emotional situations

---

## 4. File Structure

```
hitesh.md              # Raw style analysis + full system prompt (~717 lines)
piyush.md              # Raw style analysis + full system prompt (~1081 lines)
src/lib/prompts.ts     # Production system prompts (~157 lines total, 2 prompts)
```

The raw `.md` files serve as the **source of truth** and reference material. The `prompts.ts` file contains the **runtime-ready condensed versions** used by the API route.

---

## 5. Limitations & Future Improvement

The persona models have documented limitations (from the style guides):

- **Private one-to-one chat style** — current data is mostly from livestreams; private chat brevity may differ
- **Formal business communication** — limited evidence for corporate/client settings
- **Deep emotional support** — grief, crisis, and personal conflict handling is uncertain
- **Strong anger** — genuine intense anger has insufficient evidence in the transcripts

### How to improve:
- Add one-to-one casual conversation transcripts
- Add formal client/business meeting recordings
- Add emotionally supportive interaction samples
- Add short-form text chat samples (current data is long-form spoken)
