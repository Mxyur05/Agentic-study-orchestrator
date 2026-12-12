# Bhai — The Agentic Study Orchestrator (BrainHeaters)

**Bhai** is an agentic academic orchestrator built with **Next.js 15 (App Router)**, **TypeScript (`strict: true`)**, **Tailwind CSS**, and **Zod**. It unifies student syllabus telemetry, weak quiz/lab diagnostics, saved multi-agent artifacts (**Pluto** notes, **Kabir** QBanks/PYQs, **Lilic** doubts), and **Uzi** university ATKT ordinances into an actionable study workspace.

---

## System Architecture

```mermaid
flowchart TD
    UI["Student Workspace UI (Chat + Snapshot + My Plan)"] -->|POST /api/bhai (NDJSON Stream)| ORCH["Bhai Orchestrator (lib/agent/orchestrator.ts)"]
    ORCH --> CACHE{"Short-TTL Cache Hit?\n(lib/agent/cache.ts)"}
    CACHE -->|Yes: cacheHit = true| STREAM["Streamed Answer + Action Cards + Per-Turn Trace"]
    CACHE -->|No| INTENT["Intent Classification & Subject Detection"]
    INTENT --> PLAN["Dynamic Tool Execution Plan"]
    PLAN --> TOOLS["Zod Input/Output Validated Tools (lib/agent/tools.ts)"]
    TOOLS --> T1["get_student_progress & get_weak_topics"]
    TOOLS --> T2["get_agent_artifacts (Pluto / Kabir / Lilic)"]
    TOOLS --> T3["get_study_plan & mutate_study_plan"]
    TOOLS --> UZI["delegate_to_specialist -> Uzi (MU/GTU ATKT Rules)"]
    T1 & T2 & T3 --> STORE[("Persisted Student Store (lib/store.ts)")]
    STORE & UZI --> LLM["LLM Router with Timeout + Auto-Fallback\n(Groq Primary -> Backup / Grounded Synthesizer)"]
    LLM --> STREAM
    STREAM --> UI
    UI -->|Click Action Card / Quiz| STATE["POST /api/state"]
    STATE --> STORE