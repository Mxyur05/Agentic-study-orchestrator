import assert from "node:assert/strict";
import { streamStudyOrchestrator } from "../lib/agent/orchestrator";
import { resetStore } from "../lib/store";

type EvalCase = {
  studentId: string;
  prompt: string;
  expectedTools: string[];
  mustContain: string[];
};

const EVAL_CASES: EvalCase[] = [
  {
    studentId: "rohan",
    prompt: "How can I clear my ATKT in Operating Systems?",
    expectedTools: ["get_student_progress", "get_weak_topics", "get_agent_artifacts", "delegate_to_specialist"],
    mustContain: ["42%", "18", "30%"]
  },
  {
    studentId: "rohan",
    prompt: "Plan my next 3 days for Operating Systems",
    expectedTools: ["get_student_progress", "get_study_plan"],
    mustContain: ["OS"]
  },
  {
    studentId: "rohan",
    prompt: "What notes or QBank packs have I already made for Operating Systems?",
    expectedTools: ["get_agent_artifacts"],
    mustContain: ["Banker"]
  },
  {
    studentId: "rohan",
    prompt: "Where am I weak right now and what should I fix first?",
    expectedTools: ["get_weak_topics"],
    mustContain: ["Deadlocks"]
  },
  {
    studentId: "kabir",
    prompt: "Am I eligible for Sem 5 if I have 2 ATKTs?",
    expectedTools: ["delegate_to_specialist"],
    mustContain: ["eligible"]
  },
  {
    studentId: "ananya",
    prompt: "What should I study for Machine Learning?",
    expectedTools: ["get_student_progress", "get_weak_topics"],
    mustContain: ["84%"]
  },
  {
    studentId: "ananya",
    prompt: "How much should I study for Machine Learning?",
    expectedTools: ["get_student_progress"],
    mustContain: ["6"]
  },
  {
    studentId: "kabir",
    prompt: "How can I clear my ATKT in Signals & Systems?",
    expectedTools: ["get_student_progress", "delegate_to_specialist"],
    mustContain: ["28%"]
  }
];

async function runEval() {
  resetStore();
  console.log("Running 8-Prompt Agentic Study Orchestrator Eval Suite...\n");
  let passed = 0;

  for (let i = 0; i < EVAL_CASES.length; i++) {
    const tc = EVAL_CASES[i]!;
    let text = "";
    let called: string[] = [];

    for await (const evt of streamStudyOrchestrator({
      studentId: tc.studentId,
      message: tc.prompt
    })) {
      if (evt.type === "text") text += evt.delta;
      if (evt.type === "trace") called = evt.trace.toolsCalled.map((t) => t.toolName);
    }

    for (const tool of tc.expectedTools) {
      assert.ok(called.includes(tool), `Case ${i + 1} missing expected tool: ${tool}`);
    }
    for (const token of tc.mustContain) {
      assert.ok(text.toLowerCase().includes(token.toLowerCase()), `Case ${i + 1} missing grounded fact: ${token}`);
    }

    passed++;
    console.log(`✓ [${passed}/${EVAL_CASES.length}] (${tc.studentId}) "${tc.prompt}" -> tools: [${called.join(", ")}]`);
  }

  console.log(`\nAll ${passed}/${EVAL_CASES.length} eval assertions passed.`);
}

runEval();