"use client";

import React from "react";
import { Clock } from "lucide-react";
import { SubjectProgress } from "@/lib/types";

export function ExamRadarCard({ subjects }: { subjects: SubjectProgress[] }) {
  return (
    <section className="mac-window animate-mac-fade-up rounded-[22px] p-3.5 flex flex-col gap-2.5">
      <div className="flex items-center justify-between">
        <h3
          className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
          style={{ color: "var(--mac-text)" }}
        >
          <Clock className="w-4 h-4" style={{ color: "var(--mac-orange)" }} /> Exam Radar &amp; Remaining Load
        </h3>
        <span className="text-[10px] font-medium" style={{ color: "var(--mac-muted)" }}>
          Sorted by nearest exam date
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        {subjects.map((s) => (
          <div
            key={s.subjectCode}
            className="p-3 rounded-2xl flex flex-col justify-between gap-1.5 transition-transform duration-200 hover:scale-[1.01]"
            style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
          >
            <div className="flex items-center justify-between gap-1">
              <span className="text-xs font-bold truncate" style={{ color: "var(--mac-text)" }}>
                {s.subjectCode} • {s.subjectName}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px]" style={{ color: "var(--mac-muted)" }}>
                {s.examDate} • <strong style={{ color: "var(--mac-text)" }}>{s.pagesRemaining}p left</strong>
              </span>
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0"
                style={{
                  backgroundColor: s.examInDays <= 4 ? "var(--mac-red-soft)" : "var(--mac-orange-soft)",
                  color: s.examInDays <= 4 ? "var(--mac-red)" : "var(--mac-orange)"
                }}
              >
                {s.examInDays}d left
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}