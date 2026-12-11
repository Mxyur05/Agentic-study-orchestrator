# Bhai — The Agentic Study Orchestrator (BrainHeaters)

**Bhai** is an agentic academic orchestrator built with **Next.js 15 (App Router)**, **TypeScript**, **Tailwind CSS**, and **Zod**. It unifies student syllabus telemetry, weak quiz/lab diagnostics, saved multi-agent artifacts (**Pluto** notes, **Kabir** QBanks/PYQs, **Lilic** doubts), and **Uzi** university ATKT ordinances into an actionable study workspace.

## Architecture & Highlights
- **5 Zod-Validated Tools (`lib/agent/tools.ts`, `lib/agent/schemas.ts`)**: `get_student_progress`, `get_weak_topics`, `get_agent_artifacts`, `get_study_plan`, `mutate_study_plan_or_recommend_action`, and `delegate_to_specialist` (Uzi).
- **Multi-Provider Routing, Failover & Short-TTL Cache (`lib/agent/llm.ts`, `lib/agent/cache.ts`)**: Primary inference via Groq with automatic failover, a live **Simulate Fallback** toggle, and a **Per-Turn Trace Drawer** (tool latency, Zod I/O badges, token usage, cost, and cache hits).
- **macOS Desktop Workspace (`app/page.tsx`)**: Light/Dark themes, 3 student personas (**Rohan**, **Ananya**, **Kabir**), split **My Plan** queues, **Exam Radar**, and interactive **Practice Quiz** + **Quick Look** modals.

## Quick Start
```bash
npm install
cp .env.example .env.local
npm run dev