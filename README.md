

https://github.com/user-attachments/assets/83656b65-b96d-46a1-a5d5-eb095b9af00a

# Bhai — The Agentic Study Orchestrator (BrainHeaters)

**Bhai** is an agentic academic orchestrator built with **Next.js 15 (App Router)**, **TypeScript (`strict: true`)**, **Tailwind CSS**, and **Zod**. It unifies student syllabus telemetry, weak quiz/lab diagnostics, saved multi-agent artifacts (**Pluto** notes, **Kabir** QBanks/PYQs, **Lilic** doubts), and **Uzi** university ATKT ordinances into an actionable study workspace.

---

## System Architecture

```mermaid
flowchart TD
    UI[Student Workspace UI] -->|POST /api/bhai| ORCH[Bhai Orchestrator]
    ORCH --> CACHE{Short-TTL Cache Hit?}
    CACHE -->|Yes| STREAM[Streamed Answer + Trace]
    CACHE -->|No| INTENT[Intent & Subject Detection]
    INTENT --> PLAN[Dynamic Tool Execution Plan]
    PLAN --> TOOLS[Zod-Validated Tools]
    TOOLS --> T1[get_student_progress & get_weak_topics]
    TOOLS --> T2[get_agent_artifacts: Pluto, Kabir, Lilic]
    TOOLS --> T3[get_study_plan & mutate_study_plan]
    TOOLS --> UZI[delegate_to_specialist: Uzi ATKT Rules]
    T1 --> STORE[(Student Data Store)]
    T2 --> STORE
    T3 --> STORE
    STORE --> LLM[LLM Router: Groq Primary + Auto-Fallback]
    UZI --> LLM
    LLM --> STREAM
    STREAM --> UI
    UI -->|Action Card / Quiz| STATE[POST /api/state]
    STATE --> STORE
```

---

## Key Features

- **5 Zod-Validated Agentic Tools (`lib/agent/tools.ts` & `lib/agent/schemas.ts`)**: Every tool validates both input arguments and output payloads with Zod before returning data to the orchestrator.
- **Specialist Handoff (`lib/agent/specialists.ts`)**: Routes university ordinance, ATKT carry-forward eligibility, and grace-mark queries to **Uzi**.
- **LLM Reliability, Failover & Short-TTL Cache (`lib/agent/llm.ts`, `lib/agent/cache.ts`)**: Wraps model inference with request timeouts, automatic fallback, a live **Simulate Fallback** toggle, and a **Per-Turn Trace Drawer** showing tool calls, arguments, latency, token usage, estimated USD cost, and cache hits.
- **Self-Seeded Personas & Persisted Mutations (`lib/store.ts`)**: 1-click switcher across **Rohan Sharma**, **Ananya Desai**, and **Kabir Verma** with immediate persisted updates to **My Plan** and quiz mastery scores.

---

## Quick Start (< 3 Minutes)

```bash
git clone https://github.com/Mxyur05/BHAI-Study-Orchestrator.git
cd BHAI-Study-Orchestrator
npm install
cp .env.example .env.local
npm run dev
```

Open **`http://localhost:3000`** in your browser. *(Works out-of-the-box even without API keys via the deterministic tool-grounded synthesizer; add `GROQ_API_KEY` in `.env.local` for live LLM inference.)*

---

## Verification & Automated Eval Suite

```bash
npm run typecheck   # Strict TypeScript check
npm run eval        # Runs 8-prompt grounded tool & anti-hallucination assertion suite
npm run build       # Production Next.js build
```
