"use client";

import React from "react";
import {
  AlertCircle,
  BookOpen,
  Flame,
  FolderKanban,
  GraduationCap
} from "lucide-react";
import { AgentArtifact, StudentPersona } from "@/lib/types";

export function SnapshotPanel(props: {
  persona: StudentPersona;
  onOpenArtifact: (artifact: AgentArtifact) => void;
}) {
  const { persona } = props;

  return (
    <aside className="flex flex-col gap-4">
      {/* Student Profile Card */}
      <section className="mac-window animate-mac-fade-up rounded-[22px] p-4">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
              style={{ backgroundColor: "var(--mac-accent-soft)", color: "var(--mac-accent)" }}
            >
              {persona.tag}
            </span>
            <h2 className="text-lg font-bold mt-1.5" style={{ color: "var(--mac-text)" }}>
              {persona.name}
            </h2>
            <p className="text-xs flex items-center gap-1.5 mt-0.5" style={{ color: "var(--mac-muted)" }}>
              <GraduationCap className="w-3.5 h-3.5 shrink-0" />
              Sem {persona.semester} • {persona.branch} • {persona.university}
            </p>
          </div>
          <div className="text-right shrink-0">
            <div
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold"
              style={{ backgroundColor: "var(--mac-orange-soft)", color: "var(--mac-orange)" }}
            >
              <Flame className="w-3.5 h-3.5" /> {persona.studyStreakDays}d streak
            </div>
            <p className="text-[11px] mt-1" style={{ color: "var(--mac-muted)" }}>
              {persona.readingHoursThisWeek}h / {persona.targetReadingHours}h target
            </p>
          </div>
        </div>
      </section>

      {/* Subject & Material Progress */}
      <section className="mac-window animate-mac-fade-up rounded-[22px] p-4 flex flex-col gap-3">
        <h3
          className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
          style={{ color: "var(--mac-muted)" }}
        >
          <BookOpen className="w-4 h-4" style={{ color: "var(--mac-accent)" }} /> Subject &amp; Material Progress
        </h3>

        <div className="flex flex-col gap-2.5">
          {persona.subjects.map((sub) => {
            const isAtkt = persona.atktSubjects.includes(sub.subjectCode);
            return (
              <div
                key={sub.subjectCode}
                className="p-3 rounded-2xl flex flex-col gap-2 transition-transform duration-200 hover:scale-[1.005]"
                style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold" style={{ color: "var(--mac-text)" }}>
                      {sub.subjectName} ({sub.subjectCode})
                    </span>
                    {isAtkt ? (
                      <span
                        className="px-1.5 py-0.5 rounded-full text-[10px] font-bold"
                        style={{ backgroundColor: "var(--mac-red-soft)", color: "var(--mac-red)" }}
                      >
                        ATKT
                      </span>
                    ) : null}
                  </div>
                  <span className="text-[11px] font-bold" style={{ color: "var(--mac-orange)" }}>
                    Exam in {sub.examInDays}d
                  </span>
                </div>

                <div className="w-full h-2 rounded-full overflow-hidden" style={{ backgroundColor: "var(--mac-inset)" }}>
                  <div
                    className="h-full rounded-full transition-all duration-700 ease-out"
                    style={{
                      width: `${sub.overallPercent}%`,
                      backgroundColor: sub.overallPercent < 50 ? "var(--mac-red)" : "var(--mac-green)"
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5 text-[11px]" style={{ color: "var(--mac-muted)" }}>
                  <span>
                    Course Notes: <strong style={{ color: "var(--mac-text)" }}>{sub.overallPercent}%</strong> ({sub.pagesRemaining}p left)
                  </span>
                  <span>
                    PYQs: <strong style={{ color: "var(--mac-text)" }}>{sub.materials.pyqsCompleted}/{sub.materials.pyqsTotal}</strong> • VIVA:{" "}
                    <strong style={{ color: "var(--mac-text)" }}>{sub.materials.vivaImpsCompleted}/{sub.materials.vivaImpsTotal}</strong>
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Weak Subjects & Modules */}
      <section className="mac-window animate-mac-fade-up rounded-[22px] p-4 flex flex-col gap-2.5">
        <h3
          className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
          style={{ color: "var(--mac-muted)" }}
        >
          <AlertCircle className="w-4 h-4" style={{ color: "var(--mac-red)" }} /> Weak Subjects &amp; Modules
        </h3>
        <div className="flex flex-wrap gap-2">
          {persona.moduleScores
            .filter((m) => m.combinedScorePercent < 65)
            .sort((a, b) => a.combinedScorePercent - b.combinedScorePercent)
            .map((mod) => {
              const isCritical = mod.status === "critical";
              return (
                <div
                  key={mod.id}
                  className="px-2.5 py-1.5 rounded-xl text-xs flex items-center gap-2 font-medium transition-transform duration-200 hover:scale-[1.02]"
                  style={{
                    backgroundColor: isCritical ? "var(--mac-red-soft)" : "var(--mac-orange-soft)",
                    color: isCritical ? "var(--mac-red)" : "var(--mac-orange)",
                    border: "1px solid var(--mac-border)"
                  }}
                >
                  <span className="font-bold">{mod.subjectCode}</span>
                  <span>{mod.moduleName}</span>
                  <span
                    className="px-1.5 py-0.5 rounded-md font-bold text-[11px]"
                    style={{ backgroundColor: "var(--mac-card)", color: "var(--mac-text)" }}
                  >
                    {mod.combinedScorePercent}%
                  </span>
                </div>
              );
            })}
        </div>
      </section>

      {/* Saved Agent Work (Notes, QBank, Tutor) */}
      <section className="mac-window animate-mac-fade-up rounded-[22px] p-4 flex flex-col gap-2.5">
        <h3
          className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
          style={{ color: "var(--mac-muted)" }}
        >
          <FolderKanban className="w-4 h-4" style={{ color: "var(--mac-accent)" }} /> Saved Agent Work (Notes • QBank • Tutor)
        </h3>
        <div className="flex flex-col gap-2">
          {persona.artifacts.map((art) => (
            <button
              key={art.id}
              type="button"
              onClick={() => props.onOpenArtifact(art)}
              className="text-left p-2.5 rounded-2xl transition-all duration-200 flex items-start justify-between gap-2 hover:scale-[1.01]"
              style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
            >
              <div>
                <div className="flex items-center gap-1.5">
                  <span
                    className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                    style={{
                      backgroundColor:
                        art.agent === "Notes"
                          ? "rgba(175, 82, 222, 0.16)"
                          : art.agent === "QBank"
                          ? "var(--mac-orange-soft)"
                          : "var(--mac-accent-soft)",
                      color:
                        art.agent === "Notes"
                          ? "#AF52DE"
                          : art.agent === "QBank"
                          ? "var(--mac-orange)"
                          : "var(--mac-accent)"
                    }}
                  >
                    {art.type}
                  </span>
                  <span className="text-[10px] font-medium" style={{ color: "var(--mac-muted)" }}>
                    {art.subjectCode} • {art.createdAt}
                  </span>
                </div>
                <p className="text-xs font-semibold mt-1" style={{ color: "var(--mac-text)" }}>
                  {art.title}
                </p>
              </div>
              <span className="text-[11px] font-bold shrink-0" style={{ color: "var(--mac-accent)" }}>
                Open
              </span>
            </button>
          ))}
        </div>
      </section>
    </aside>
  );
}