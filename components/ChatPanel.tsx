"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  CalendarPlus,
  CheckCircle2,
  Cpu,
  Loader2,
  PlayCircle,
  Send,
  Sparkles
} from "lucide-react";
import { ActionCardPayload, AgentTrace, ChatMessage, StudentPersona } from "@/lib/types";
import { OrchestratorLogo } from "./OrchestratorLogo";

function renderInlineBold(text: string): React.ReactNode {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return (
        <strong key={i} className="font-bold" style={{ color: "var(--mac-accent)" }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
}

function FormattedAssistantResponse({ content }: { content: string }) {
  const lines = content.split("\n");
  return (
    <div className="flex flex-col gap-2 text-xs sm:text-sm leading-relaxed" style={{ color: "var(--mac-text)" }}>
      {lines.map((rawLine, idx) => {
        const line = rawLine.trim();
        if (!line) return <div key={idx} className="h-1" />;

        if (line.startsWith("### ")) {
          return (
            <h3
              key={idx}
              className="text-sm sm:text-base font-bold tracking-tight pb-1.5"
              style={{ color: "var(--mac-text)", borderBottom: "1px solid var(--mac-border)" }}
            >
              {line.replace(/^###\s+/, "")}
            </h3>
          );
        }

        if (line.startsWith("• ") || line.startsWith("- ") || line.startsWith("* ")) {
          const body = line.replace(/^[•\-*]\s+/, "");
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span
                className="w-1.5 h-1.5 rounded-full mt-2 shrink-0"
                style={{ backgroundColor: "var(--mac-accent)" }}
              />
              <p className="flex-1">{renderInlineBold(body)}</p>
            </div>
          );
        }

        if (/^\d+\.\s+/.test(line)) {
          const match = line.match(/^(\d+\.)\s+(.*)$/);
          const num = match?.[1] ?? "1.";
          const body = match?.[2] ?? line;
          return (
            <div key={idx} className="flex items-start gap-2 pl-1">
              <span className="text-xs font-bold mt-0.5 shrink-0" style={{ color: "var(--mac-accent)" }}>
                {num}
              </span>
              <p className="flex-1">{renderInlineBold(body)}</p>
            </div>
          );
        }

        return <p key={idx}>{renderInlineBold(line)}</p>;
      })}
    </div>
  );
}

export function ChatPanel(props: {
  persona: StudentPersona;
  messages: ChatMessage[];
  sending: boolean;
  onSendPrompt: (text: string) => void;
  onTriggerActionCard: (card: ActionCardPayload) => Promise<void>;
  completedCardIds: Record<string, boolean>;
  onOpenTrace: (trace: AgentTrace) => void;
}) {
  const [input, setInput] = useState("");
  const chatScrollRef = useRef<HTMLDivElement | null>(null);

  const primarySubject =
    props.persona.subjects.find((s) => props.persona.atktSubjects.includes(s.subjectCode)) ??
    props.persona.subjects[0];
  const subjName = primarySubject?.subjectName ?? "Operating Systems";

  const starterPrompts = [
    `Plan my next 3 days for ${subjName}`,
    `What should I study for ${subjName}?`,
    `How much should I study for ${subjName}?`,
    `How can I clear my ATKT in ${subjName}?`,
    "Where am I weak right now and what should I fix first?",
    `What notes or QBank packs have I already made for ${subjName}?`
  ];

  // Scroll ONLY inside the chat messages container so the outer screen never jumps/slides
  useEffect(() => {
    const el = chatScrollRef.current;
    if (el) {
      el.scrollTop = el.scrollHeight;
    }
  }, [props.messages, props.sending]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || props.sending) return;
    setInput("");
    props.onSendPrompt(trimmed);
  };

  return (
    <section className="mac-window rounded-[22px] flex flex-col overflow-hidden">
      {/* Top Starter Prompts Bar */}
      <div className="p-3.5" style={{ borderBottom: "1px solid var(--mac-border)", backgroundColor: "var(--mac-inset)" }}>
        <div className="flex items-center justify-between mb-2">
          <span
            className="text-[11px] font-bold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: "var(--mac-accent)" }}
          >
            <Sparkles className="w-3.5 h-3.5" /> 6 Agentic Test Queries ({props.persona.name})
          </span>
          <span className="text-[10px] font-medium hidden sm:inline" style={{ color: "var(--mac-muted)" }}>
            Auto-grounded in {primarySubject?.subjectCode ?? "Student"} telemetry
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
          {starterPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              disabled={props.sending}
              onClick={() => props.onSendPrompt(prompt)}
              className="group text-left px-3 py-1.5 rounded-xl text-xs font-medium transition-all flex items-center justify-between gap-2 disabled:opacity-50 hover:scale-[1.005]"
              style={{
                backgroundColor: "var(--mac-card)",
                border: "1px solid var(--mac-border)",
                color: "var(--mac-text)"
              }}
            >
              <span className="line-clamp-1">{prompt}</span>
              <ArrowUpRight
                className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform"
                style={{ color: "var(--mac-accent)" }}
              />
            </button>
          ))}
        </div>
      </div>

      {/* Internal Scrollable Messages Feed (Fixed Height prevents outer page sliding) */}
      <div
        ref={chatScrollRef}
        className="p-4 overflow-y-auto flex flex-col gap-4 h-[430px] sm:h-[465px]"
      >
        {props.messages.length === 0 ? (
          <div className="my-auto text-center max-w-md mx-auto py-8 flex flex-col items-center">
            <OrchestratorLogo size={54} />
            <h2 className="text-lg font-bold mt-3.5" style={{ color: "var(--mac-text)" }}>
              Ask Anything About Your Prep
            </h2>
            <p className="text-xs mt-1.5 leading-relaxed" style={{ color: "var(--mac-muted)" }}>
              Study Orchestrator inspects your course notes progress, weak quiz/lab modules, saved{" "}
              <strong style={{ color: "var(--mac-text)" }}>Notes</strong> notes,{" "}
              <strong style={{ color: "var(--mac-text)" }}>QBank</strong> QBanks, and{" "}
              <strong style={{ color: "var(--mac-text)" }}>Policy</strong> university ATKT rules via Zod-validated tools.
            </p>
          </div>
        ) : (
          props.messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex flex-col gap-2 max-w-3xl ${
                msg.role === "user" ? "self-end items-end" : "self-start items-start w-full"
              }`}
            >
              {msg.role === "assistant" && msg.pills && msg.pills.length > 0 ? (
                <div className="mac-inset w-full p-2.5 rounded-2xl flex flex-col gap-1.5">
                  <span
                    className="text-[10px] font-bold uppercase tracking-wider flex items-center gap-1"
                    style={{ color: "var(--mac-muted)" }}
                  >
                    <Cpu className="w-3 h-3" style={{ color: "var(--mac-accent)" }} /> Live Tool Telemetry
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {msg.pills.map((pill) => (
                      <span
                        key={pill.id}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold transition-all"
                        style={
                          pill.done
                            ? {
                                backgroundColor: "var(--mac-green-soft)",
                                color: "var(--mac-green)",
                                border: "1px solid var(--mac-border)"
                              }
                            : {
                                backgroundColor: "var(--mac-accent-soft)",
                                color: "var(--mac-accent)",
                                border: "1px solid var(--mac-border)"
                              }
                        }
                      >
                        {pill.done ? (
                          <CheckCircle2 className="w-3 h-3 shrink-0" />
                        ) : (
                          <Loader2 className="w-3 h-3 animate-spin shrink-0" />
                        )}
                        <span>{pill.label}</span>
                      </span>
                    ))}
                  </div>
                </div>
              ) : null}

              {msg.role === "user" ? (
                <div
                  className="px-4 py-2.5 rounded-[18px] rounded-br-sm text-xs sm:text-sm font-medium text-white shadow-sm"
                  style={{ backgroundColor: "var(--mac-accent)" }}
                >
                  {msg.content}
                </div>
              ) : (
                <div
                  className="p-3.5 rounded-[18px] rounded-bl-sm w-full"
                  style={{
                    backgroundColor: "var(--mac-card)",
                    border: "1px solid var(--mac-border)"
                  }}
                >
                  {msg.content ? (
                    <FormattedAssistantResponse content={msg.content} />
                  ) : (
                    <div className="flex items-center gap-2 text-xs" style={{ color: "var(--mac-muted)" }}>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" style={{ color: "var(--mac-accent)" }} />
                      <span>Synthesizing grounded plan from verified tools...</span>
                    </div>
                  )}
                </div>
              )}

              {msg.role === "assistant" && msg.actionCards && msg.actionCards.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 w-full">
                  {msg.actionCards.map((card) => {
                    const isDone = Boolean(props.completedCardIds[card.id]);
                    const Icon =
                      card.type === "SCHEDULE_REVISION"
                        ? CalendarPlus
                        : card.type === "START_QUIZ"
                        ? PlayCircle
                        : BookOpen;

                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => props.onTriggerActionCard(card)}
                        className="text-left p-2.5 rounded-2xl transition-all flex flex-col justify-between gap-1 hover:scale-[1.01]"
                        style={
                          isDone
                            ? {
                                backgroundColor: "var(--mac-green-soft)",
                                border: "1px solid var(--mac-green)",
                                color: "var(--mac-green)"
                              }
                            : {
                                backgroundColor: "var(--mac-card)",
                                border: "1px solid var(--mac-border-strong)",
                                color: "var(--mac-text)"
                              }
                        }
                      >
                        <div
                          className="flex items-start gap-1.5 text-xs font-bold"
                          style={{ color: isDone ? "var(--mac-green)" : "var(--mac-accent)" }}
                        >
                          <Icon className="w-4 h-4 shrink-0 mt-0.5" />
                          <span>
                            {isDone && card.type === "SCHEDULE_REVISION"
                              ? "✓ Added to My Plan"
                              : card.label}
                          </span>
                        </div>
                        <p className="text-[11px] line-clamp-2" style={{ color: "var(--mac-muted)" }}>
                          {card.subtitle}
                        </p>
                      </button>
                    );
                  })}
                </div>
              ) : null}

              {msg.role === "assistant" && msg.trace ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => props.onOpenTrace(msg.trace!)}
                    className="mac-inset inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold transition-all hover:opacity-85"
                    style={{ color: "var(--mac-text)" }}
                  >
                    <Activity className="w-3.5 h-3.5" style={{ color: "var(--mac-accent)" }} />
                    <span>
                      Trace • {msg.trace.toolsCalled.length} tools • {msg.trace.totalLatencyMs}ms • $
                      {msg.trace.estimatedCostUsd.toFixed(5)}
                    </span>
                    {msg.trace.fallbackTriggered ? (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ backgroundColor: "var(--mac-red-soft)", color: "var(--mac-red)" }}
                      >
                        Fallback
                      </span>
                    ) : null}
                    {msg.trace.cacheHit ? (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ backgroundColor: "var(--mac-green-soft)", color: "var(--mac-green)" }}
                      >
                        Cache Hit
                      </span>
                    ) : null}
                  </button>
                </div>
              ) : null}
            </div>
          ))
        )}
      </div>

      {/* macOS Spotlight-style Input Bar */}
      <form
        onSubmit={handleSubmit}
        className="p-3 flex items-center gap-2"
        style={{ borderTop: "1px solid var(--mac-border)", backgroundColor: "var(--mac-inset)" }}
      >
        <input
          type="text"
          value={input}
          disabled={props.sending}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask about ${subjName}, ATKT rules, weak modules, or saved notes/QBanks...`}
          className="flex-1 h-10 px-4 rounded-full text-sm focus:outline-none transition-all"
          style={{
            backgroundColor: "var(--mac-card)",
            border: "1px solid var(--mac-border-strong)",
            color: "var(--mac-text)"
          }}
        />
        <button
          type="submit"
          disabled={props.sending || !input.trim()}
          className="h-10 px-5 rounded-full text-white font-semibold text-xs inline-flex items-center gap-1.5 transition-all disabled:opacity-45 shadow-sm"
          style={{ backgroundColor: "var(--mac-accent)" }}
        >
          <span>{props.sending ? "Thinking..." : "Ask"}</span>
          <Send className="w-3.5 h-3.5" />
        </button>
      </form>
    </section>
  );
}