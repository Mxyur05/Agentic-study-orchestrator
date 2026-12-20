

https://github.com/user-attachments/assets/65b8648a-afc9-4564-9ab3-23271f6c42be

# Agentic Study Orchestrator

**Agentic Study Orchestrator** is an academic workspace built with **Next.js 15 (App Router)**, **TypeScript (`strict: true`)**, **Tailwind CSS**, and **Zod**. It unifies student syllabus telemetry, weak quiz/lab diagnostics, saved multi-agent artifacts (**Notes Studio** artifacts, **QBank/PYQ** archives, **Doubt Solver** threads), and university **ATKT ordinance** policies into an actionable study workspace.

---

## System Architecture

```mermaid
flowchart TD
    UI[Student Workspace UI] -->|POST /api/orchestrator| ORCH[Study Orchestrator]
    ORCH --> CACHE{Short-TTL Cache Hit?}
    CACHE -->|Yes| STREAM[Streamed Answer + Trace]
    CACHE -->|No| INTENT[Intent & Subject Detection]
    INTENT --> PLAN[Dynamic Tool Execution Plan]
    PLAN --> TOOLS[Zod-Validated Tools]
    TOOLS --> T1[get_student_progress & get_weak_topics]
    TOOLS --> T2[get_agent_artifacts: Notes, QBanks, Doubts]
    TOOLS --> T3[get_study_plan & mutate_study_plan]
    TOOLS --> SPEC[delegate_to_specialist: ATKT Rules]
    T1 --> STORE[(Student Data Store)]
    T2 --> STORE
    T3 --> STORE
    STORE --> LLM[LLM Router: Groq Primary + Auto-Fallback]
    SPEC --> LLM
    LLM --> STREAM
    STREAM --> UI
    UI -->|Action Card / Quiz| STATE[POST /api/state]
    STATE --> STORE
```

---

## Key Features

- **5 Zod-Validated Agentic Tools (`lib/agent/tools.ts` & `lib/agent/schemas.ts`)**: Every tool validates both input arguments and output payloads with Zod before returning data to the orchestrator.
- **Specialist Handoff (`lib/agent/specialists.ts`)**: Routes university ordinance, ATKT carry-forward eligibility, and grace-mark queries to the **Ordinance Specialist**.
- **LLM Reliability, Failover & Short-TTL Cache (`lib/agent/llm.ts`, `lib/agent/cache.ts`)**: Wraps model inference with request timeouts, automatic fallback, a live **Simulate Fallback** toggle, and a **Per-Turn Trace Drawer** showing tool calls, arguments, latency, token usage, estimated USD cost, and cache hits.
- **Self-Seeded Personas & Persisted Mutations (`lib/store.ts`)**: 1-click switcher across **Rohan Sharma**, **Ananya Desai**, and **Kabir Verma** with immediate persisted updates to **My Plan** and quiz mastery scores.

---

## Quick Start (< 3 Minutes)

```bash
git clone https://github.com/Mxyur05/Agentic-study-orchestrator.git
cd Agentic-study-orchestrator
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
