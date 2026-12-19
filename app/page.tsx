"use client";

import React, { useCallback, useEffect, useState } from "react";
import { ChatPanel } from "@/components/ChatPanel";
import { ExamRadarCard } from "@/components/ExamRadarCard";
import { ArtifactModal, PracticeQuizModal, TraceDrawerModal } from "@/components/Modals";
import { MyPlanCard } from "@/components/MyPlanCard";
import { PersonaHeader } from "@/components/PersonaHeader";
import { SnapshotPanel } from "@/components/SnapshotPanel";
import {
  ActionCardPayload,
  AgentArtifact,
  AgentTrace,
  ChatMessage,
  StudentPersona
} from "@/lib/types";

type PersonaSummary = {
  id: string;
  name: string;
  tag: string;
  semester: number;
  university: string;
};

export default function OrchestratorWorkspacePage() {
  const [activeStudentId, setActiveStudentId] = useState("rohan");
  const [personas, setPersonas] = useState<PersonaSummary[]>([]);
  const [persona, setPersona] = useState<StudentPersona | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sending, setSending] = useState(false);
  const [simulateFallback, setSimulateFallback] = useState(false);
  const [completedCardIds, setCompletedCardIds] = useState<Record<string, boolean>>({});
  const [activeTrace, setActiveTrace] = useState<AgentTrace | null>(null);
  const [activeArtifact, setActiveArtifact] = useState<AgentArtifact | null>(null);
  const [quizModal, setQuizModal] = useState<{
    open: boolean;
    subjectCode: string;
    moduleName: string;
  }>({ open: false, subjectCode: "OS", moduleName: "Module 3: Deadlocks" });

  const loadPersonaState = useCallback(async (studentId: string) => {
    const res = await fetch(`/api/state?studentId=${encodeURIComponent(studentId)}`);
    const data = (await res.json()) as {
      persona: StudentPersona;
      personasList: PersonaSummary[];
    };
    setPersona(data.persona);
    setPersonas(data.personasList);
  }, []);

  useEffect(() => {
    loadPersonaState(activeStudentId);
  }, [activeStudentId, loadPersonaState]);

  const handleSelectPersona = (nextId: string) => {
    setActiveStudentId(nextId);
    setMessages([]);
    setCompletedCardIds({});
  };

  const handleSendPrompt = async (text: string) => {
    if (!persona || sending) return;
    setSending(true);

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
      timestamp: new Date().toLocaleTimeString()
    };
    const assistantId = `a-${Date.now() + 1}`;
    const assistantMsg: ChatMessage = {
      id: assistantId,
      role: "assistant",
      content: "",
      timestamp: new Date().toLocaleTimeString(),
      pills: [],
      actionCards: []
    };

    setMessages((prev) => [...prev, userMsg, assistantMsg]);

    try {
      const res = await fetch("/api/orchestrator", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: persona.id,
          message: text,
          simulateFallback
        })
      });

      if (!res.body) throw new Error("Streaming response unavailable");
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";

        for (const line of lines) {
          if (!line.trim()) continue;
          const evt = JSON.parse(line) as
            | { type: "pill"; id: string; label: string; done: boolean }
            | { type: "text"; delta: string }
            | { type: "cards"; cards: ActionCardPayload[] }
            | { type: "trace"; trace: AgentTrace }
            | { type: "error"; message: string };

          setMessages((prev) =>
            prev.map((m) => {
              if (m.id !== assistantId) return m;
              if (evt.type === "pill") {
                const existing = m.pills ?? [];
                const idx = existing.findIndex((p) => p.id === evt.id);
                const updatedPills =
                  idx >= 0
                    ? existing.map((p, i) => (i === idx ? { id: evt.id, label: evt.label, done: evt.done } : p))
                    : [...existing, { id: evt.id, label: evt.label, done: evt.done }];
                return { ...m, pills: updatedPills };
              }
              if (evt.type === "text") {
                return { ...m, content: m.content + evt.delta };
              }
              if (evt.type === "cards") {
                return { ...m, actionCards: evt.cards };
              }
              if (evt.type === "trace") {
                return { ...m, trace: evt.trace };
              }
              if (evt.type === "error") {
                return { ...m, content: `Error: ${evt.message}` };
              }
              return m;
            })
          );
        }
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Failed to reach Study Orchestrator";
      setMessages((prev) =>
        prev.map((m) => (m.id === assistantId ? { ...m, content: `Error: ${msg}` } : m))
      );
    } finally {
      setSending(false);
    }
  };

  const handleTriggerActionCard = async (card: ActionCardPayload) => {
    if (!persona) return;

    if (card.type === "SCHEDULE_REVISION" && card.tasksToInsert) {
      const res = await fetch("/api/state", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "ADD_PLAN_TASKS",
          studentId: persona.id,
          tasks: card.tasksToInsert
        })
      });
      const data = (await res.json()) as { persona?: StudentPersona };
      if (data.persona) setPersona(data.persona);
      setCompletedCardIds((prev) => ({ ...prev, [card.id]: true }));
      return;
    }

    if (card.type === "OPEN_STUDY_NOTE" || card.type === "OPEN_QBANK_PACK") {
      const found =
        persona.artifacts.find((a) => a.id === card.artifactId) ??
        persona.artifacts.find((a) => a.subjectCode === card.subjectCode);
      if (found) setActiveArtifact(found);
      return;
    }

    if (card.type === "START_QUIZ") {
      setQuizModal({
        open: true,
        subjectCode: card.subjectCode,
        moduleName: card.moduleName ?? "Weak Module Practice"
      });
    }
  };

  const handleToggleTask = async (taskId: string) => {
    if (!persona) return;
    const res = await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "TOGGLE_TASK",
        studentId: persona.id,
        taskId
      })
    });
    const data = (await res.json()) as { persona?: StudentPersona };
    if (data.persona) setPersona(data.persona);
  };

  const handleResetDemo = async () => {
    if (!persona) return;
    const res = await fetch("/api/state", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type: "RESET_DEMO",
        studentId: persona.id
      })
    });
    const data = (await res.json()) as { persona?: StudentPersona };
    if (data.persona) setPersona(data.persona);
    setMessages([]);
    setCompletedCardIds({});
  };

  return (
    <div className="min-h-screen flex flex-col">
      <PersonaHeader
        personas={personas}
        activeId={activeStudentId}
        onSelectPersona={handleSelectPersona}
        simulateFallback={simulateFallback}
        onToggleFallback={() => setSimulateFallback((v) => !v)}
        onResetDemo={handleResetDemo}
      />

      {/* Full-Bleed 3-Column macOS Desktop Workspace */}
      <main className="flex-1 w-full max-w-full px-3 sm:px-4 py-3.5 grid grid-cols-1 xl:grid-cols-12 gap-3.5 items-start">
        {/* Left Column: Split My Plan (2 Sections) + Connected Agent Mesh */}
        <div className="xl:col-span-3 order-2 xl:order-1">
          {persona ? (
            <MyPlanCard tasks={persona.studyPlan} onToggleTask={handleToggleTask} />
          ) : null}
        </div>

        {/* Center Column: Chat with Study Orchestrator + Exam Radar directly below */}
        <div className="xl:col-span-5 order-1 xl:order-2 flex flex-col gap-3.5">
          {persona ? (
            <>
              <ChatPanel
                persona={persona}
                messages={messages}
                sending={sending}
                onSendPrompt={handleSendPrompt}
                onTriggerActionCard={handleTriggerActionCard}
                completedCardIds={completedCardIds}
                onOpenTrace={(t) => setActiveTrace(t)}
              />
              <ExamRadarCard subjects={persona.subjects} />
            </>
          ) : null}
        </div>

        {/* Right Column: Student Snapshot */}
        <div className="xl:col-span-4 order-3">
          {persona ? (
            <SnapshotPanel
              persona={persona}
              onOpenArtifact={(a) => setActiveArtifact(a)}
            />
          ) : null}
        </div>
      </main>

      <TraceDrawerModal trace={activeTrace} onClose={() => setActiveTrace(null)} />
      <ArtifactModal artifact={activeArtifact} onClose={() => setActiveArtifact(null)} />
      {persona ? (
        <PracticeQuizModal
          open={quizModal.open}
          subjectCode={quizModal.subjectCode}
          moduleName={quizModal.moduleName}
          questions={persona.quizzes}
          onClose={() => setQuizModal((prev) => ({ ...prev, open: false }))}
          onCompleteQuiz={async (newScore) => {
            const res = await fetch("/api/state", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                type: "SUBMIT_QUIZ_SCORE",
                studentId: persona.id,
                subjectCode: quizModal.subjectCode,
                moduleName: quizModal.moduleName,
                scorePercent: newScore
              })
            });
            const data = (await res.json()) as { persona?: StudentPersona };
            if (data.persona) setPersona(data.persona);
          }}
        />
      ) : null}
    </div>
  );
}