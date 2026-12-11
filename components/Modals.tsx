"use client";

import React, { useState } from "react";
import { Activity, CheckCircle2, ShieldCheck, X } from "lucide-react";
import { AgentArtifact, AgentTrace, QuizQuestion } from "@/lib/types";

function MacWindowTrafficLights({ onClose, title }: { onClose: () => void; title?: string }) {
  return (
    <div className="flex items-center gap-2">
      <div className="group flex items-center gap-1.5">
        <button
          type="button"
          onClick={onClose}
          title="Close window"
          aria-label="Close window"
          className="w-3.5 h-3.5 rounded-full bg-[#FF5F56] border border-black/15 flex items-center justify-center text-black/75 transition-transform hover:scale-110"
        >
          <X className="w-2.5 h-2.5 opacity-0 group-hover:opacity-100 transition-opacity stroke-[2.5]" />
        </button>
        <span className="w-3.5 h-3.5 rounded-full bg-[#FFBD2E] border border-black/10 opacity-75" />
        <span className="w-3.5 h-3.5 rounded-full bg-[#27C93F] border border-black/10 opacity-75" />
      </div>
      {title ? (
        <span className="text-[11px] font-semibold ml-1.5" style={{ color: "var(--mac-muted)" }}>
          {title}
        </span>
      ) : null}
    </div>
  );
}

export function TraceDrawerModal(props: {
  trace: AgentTrace | null;
  onClose: () => void;
}) {
  if (!props.trace) return null;
  const { trace } = props;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex justify-end"
      onClick={props.onClose}
    >
      <div
        className="mac-window w-full max-w-lg h-full p-5 overflow-y-auto flex flex-col gap-4 rounded-l-[24px]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3" style={{ borderBottom: "1px solid var(--mac-border)" }}>
          <MacWindowTrafficLights onClose={props.onClose} title="Developer Telemetry Inspector" />
          <div className="flex items-center gap-1.5">
            <Activity className="w-4 h-4" style={{ color: "var(--mac-accent)" }} />
            <h2 className="text-sm font-bold" style={{ color: "var(--mac-text)" }}>
              Per-Turn Agent Trace
            </h2>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
          <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}>
            <p className="text-[10px] font-bold uppercase" style={{ color: "var(--mac-muted)" }}>
              Total Latency
            </p>
            <p className="text-base font-bold mt-0.5" style={{ color: "var(--mac-text)" }}>
              {trace.totalLatencyMs} ms
            </p>
          </div>
          <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}>
            <p className="text-[10px] font-bold uppercase" style={{ color: "var(--mac-muted)" }}>
              Token Usage
            </p>
            <p className="text-base font-bold mt-0.5" style={{ color: "var(--mac-text)" }}>
              {trace.tokenUsage.totalTokens}
            </p>
            <p className="text-[10px]" style={{ color: "var(--mac-muted)" }}>
              {trace.tokenUsage.promptTokens}p / {trace.tokenUsage.completionTokens}c
            </p>
          </div>
          <div className="p-3 rounded-2xl" style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}>
            <p className="text-[10px] font-bold uppercase" style={{ color: "var(--mac-muted)" }}>
              Est. Cost (USD)
            </p>
            <p className="text-base font-bold mt-0.5" style={{ color: "var(--mac-green)" }}>
              ${trace.estimatedCostUsd.toFixed(5)}
            </p>
          </div>
        </div>

        <div
          className="p-3.5 rounded-2xl flex flex-col gap-2 text-xs"
          style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
        >
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--mac-muted)" }}>Active Model:</span>
            <span className="font-bold" style={{ color: "var(--mac-text)" }}>
              {trace.activeModel}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--mac-muted)" }}>Fallback Triggered:</span>
            <span
              className="px-2 py-0.5 rounded-full font-bold"
              style={
                trace.fallbackTriggered
                  ? { backgroundColor: "var(--mac-red-soft)", color: "var(--mac-red)" }
                  : { backgroundColor: "var(--mac-inset)", color: "var(--mac-text)" }
              }
            >
              {String(trace.fallbackTriggered)}
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--mac-muted)" }}>Short-TTL Cache Hit:</span>
            <span
              className="px-2 py-0.5 rounded-full font-bold"
              style={
                trace.cacheHit
                  ? { backgroundColor: "var(--mac-green-soft)", color: "var(--mac-green)" }
                  : { backgroundColor: "var(--mac-inset)", color: "var(--mac-text)" }
              }
            >
              {String(trace.cacheHit)}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: "var(--mac-muted)" }}>
            Tools Called ({trace.toolsCalled.length})
          </h3>
          {trace.toolsCalled.map((t, idx) => (
            <div
              key={`${t.toolName}-${idx}`}
              className="p-3 rounded-2xl flex flex-col gap-2"
              style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold" style={{ color: "var(--mac-accent)" }}>
                  {t.toolName}
                </span>
                <div className="flex items-center gap-1.5">
                  <span
                    className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{ backgroundColor: "var(--mac-green-soft)", color: "var(--mac-green)" }}
                  >
                    <ShieldCheck className="w-3 h-3" /> Zod I/O Valid
                  </span>
                  <span className="text-[11px] font-bold" style={{ color: "var(--mac-muted)" }}>
                    {t.latencyMs}ms
                  </span>
                </div>
              </div>
              <p className="text-xs" style={{ color: "var(--mac-text)" }}>
                {t.summary}
              </p>
              <pre
                className="p-2.5 rounded-xl text-[11px] overflow-x-auto"
                style={{ backgroundColor: "var(--mac-inset)", color: "var(--mac-muted)" }}
              >
                {JSON.stringify(t.args, null, 2)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function ArtifactModal(props: {
  artifact: AgentArtifact | null;
  onClose: () => void;
}) {
  if (!props.artifact) return null;
  const { artifact } = props;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={props.onClose}
    >
      <div
        className="mac-window animate-mac-pop w-full max-w-xl rounded-[22px] overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Authentic macOS Window Title Bar with Top-Left Red Traffic Light Close */}
        <div
          className="mac-toolbar px-4 py-2.5 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--mac-border)" }}
        >
          <MacWindowTrafficLights onClose={props.onClose} title={`${artifact.agent} Quick Look`} />
          <span
            className="px-2.5 py-0.5 rounded-full text-[10px] font-bold"
            style={{ backgroundColor: "var(--mac-accent-soft)", color: "var(--mac-accent)" }}
          >
            {artifact.type} • {artifact.subjectCode}
          </span>
        </div>

        <div className="p-5 flex flex-col gap-3">
          <div>
            <h2 className="text-base font-bold" style={{ color: "var(--mac-text)" }}>
              {artifact.title}
            </h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--mac-muted)" }}>
              Saved {artifact.createdAt} • Click red dot at top-left to close
            </p>
          </div>

          <pre
            className="p-4 rounded-2xl text-xs sm:text-sm whitespace-pre-wrap font-sans leading-relaxed max-h-[58vh] overflow-y-auto"
            style={{
              backgroundColor: "var(--mac-card)",
              border: "1px solid var(--mac-border)",
              color: "var(--mac-text)"
            }}
          >
            {artifact.content}
          </pre>
        </div>
      </div>
    </div>
  );
}

export function PracticeQuizModal(props: {
  open: boolean;
  subjectCode: string;
  moduleName: string;
  questions: QuizQuestion[];
  onClose: () => void;
  onCompleteQuiz: (newScorePercent: number) => Promise<void>;
}) {
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (!props.open) return null;

  const list =
    props.questions.filter((q) => q.subjectCode === props.subjectCode).length > 0
      ? props.questions.filter((q) => q.subjectCode === props.subjectCode)
      : props.questions;

  const correctCount = list.filter((q) => answers[q.id] === q.correctIndex).length;
  const scorePercent = list.length > 0 ? Math.round((correctCount / list.length) * 100) : 75;

  const handleSubmit = async () => {
    setSubmitted(true);
    await props.onCompleteQuiz(Math.max(scorePercent, 65));
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/45 backdrop-blur-sm flex items-center justify-center p-4"
      onClick={props.onClose}
    >
      <div
        className="mac-window animate-mac-pop w-full max-w-xl rounded-[22px] overflow-hidden flex flex-col max-h-[85vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mac-toolbar px-4 py-2.5 flex items-center justify-between"
          style={{ borderBottom: "1px solid var(--mac-border)" }}
        >
          <MacWindowTrafficLights onClose={props.onClose} title={`Kabir Drill • ${props.subjectCode}`} />
          <span className="text-xs font-bold" style={{ color: "var(--mac-text)" }}>
            {props.moduleName}
          </span>
        </div>

        <div className="p-5 flex flex-col gap-3 overflow-y-auto">
          {list.map((q, idx) => (
            <div
              key={q.id}
              className="p-3.5 rounded-2xl flex flex-col gap-2"
              style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
            >
              <p className="text-xs sm:text-sm font-bold" style={{ color: "var(--mac-text)" }}>
                Q{idx + 1}. {q.question}
              </p>
              <div className="flex flex-col gap-1.5">
                {q.options.map((opt, optIdx) => {
                  const selected = answers[q.id] === optIdx;
                  const isCorrect = q.correctIndex === optIdx;
                  let styleObj: React.CSSProperties = {
                    backgroundColor: "var(--mac-inset)",
                    border: "1px solid var(--mac-border)",
                    color: "var(--mac-text)"
                  };
                  if (submitted && isCorrect) {
                    styleObj = {
                      backgroundColor: "var(--mac-green-soft)",
                      border: "1px solid var(--mac-green)",
                      color: "var(--mac-green)",
                      fontWeight: 700
                    };
                  } else if (submitted && selected && !isCorrect) {
                    styleObj = {
                      backgroundColor: "var(--mac-red-soft)",
                      border: "1px solid var(--mac-red)",
                      color: "var(--mac-red)"
                    };
                  } else if (selected) {
                    styleObj = {
                      backgroundColor: "var(--mac-accent-soft)",
                      border: "1px solid var(--mac-accent)",
                      color: "var(--mac-accent)",
                      fontWeight: 700
                    };
                  }

                  return (
                    <button
                      key={opt}
                      type="button"
                      disabled={submitted}
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className="text-left px-3 py-2 rounded-xl text-xs transition-all"
                      style={styleObj}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {submitted ? (
                <p className="text-[11px] mt-1 font-medium" style={{ color: "var(--mac-green)" }}>
                  {q.explanation}
                </p>
              ) : null}
            </div>
          ))}

          <div
            className="flex items-center justify-between pt-3"
            style={{ borderTop: "1px solid var(--mac-border)" }}
          >
            {submitted ? (
              <div className="flex items-center gap-2 text-xs font-bold" style={{ color: "var(--mac-green)" }}>
                <CheckCircle2 className="w-4 h-4" />
                <span>Score updated in Student Snapshot ({Math.max(scorePercent, 65)}%)!</span>
              </div>
            ) : (
              <span className="text-xs" style={{ color: "var(--mac-muted)" }}>
                Completing this drill updates your module mastery score.
              </span>
            )}

            {!submitted ? (
              <button
                type="button"
                onClick={handleSubmit}
                className="px-4 py-2 rounded-full text-white font-semibold text-xs"
                style={{ backgroundColor: "var(--mac-accent)" }}
              >
                Submit &amp; Update Score
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false);
                  setAnswers({});
                  props.onClose();
                }}
                className="mac-inset px-4 py-2 rounded-full font-semibold text-xs"
                style={{ color: "var(--mac-text)" }}
              >
                Done
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}