"use client";

import React from "react";
import { CalendarClock, CheckCircle2, Circle, Cpu, Database, ListTodo } from "lucide-react";
import { StudyTask } from "@/lib/types";

function TaskItemRow({
  task,
  onToggleTask
}: {
  task: StudyTask;
  onToggleTask: (taskId: string) => void;
}) {
  return (
    <button
      type="button"
      onClick={() => onToggleTask(task.id)}
      className={`animate-mac-pop text-left p-2.5 rounded-2xl transition-all duration-200 flex items-start gap-2.5 hover:scale-[1.008] ${
        task.completed ? "opacity-55" : ""
      }`}
      style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
    >
      {task.completed ? (
        <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--mac-green)" }} />
      ) : (
        <Circle className="w-4 h-4 shrink-0 mt-0.5" style={{ color: "var(--mac-muted)" }} />
      )}
      <div className="flex-1 min-w-0">
        <p
          className={`text-xs font-semibold leading-snug ${task.completed ? "line-through" : ""}`}
          style={{ color: "var(--mac-text)" }}
        >
          {task.title}
        </p>
        <div className="flex flex-wrap items-center gap-1.5 mt-1">
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-bold"
            style={
              task.scheduledFor === "Overdue"
                ? { backgroundColor: "var(--mac-red-soft)", color: "var(--mac-red)" }
                : { backgroundColor: "var(--mac-inset)", color: "var(--mac-text)" }
            }
          >
            {task.scheduledFor}
          </span>
          <span className="text-[10px]" style={{ color: "var(--mac-muted)" }}>
            {task.subjectCode} • {task.durationMinutes}m
          </span>
          {task.source === "AI Plan" ? (
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-bold"
              style={{ backgroundColor: "var(--mac-green-soft)", color: "var(--mac-green)" }}
            >
              + AI Plan
            </span>
          ) : null}
        </div>
      </div>
    </button>
  );
}

export function MyPlanCard(props: {
  tasks: StudyTask[];
  onToggleTask: (taskId: string) => void;
}) {
  const priorityTasks = props.tasks.filter(
    (t) => !t.completed && (t.scheduledFor === "Overdue" || t.scheduledFor === "Today")
  );
  const upcomingAndDoneTasks = props.tasks.filter(
    (t) => t.completed || (t.scheduledFor !== "Overdue" && t.scheduledFor !== "Today")
  );

  const agents = [
    { name: "Notes", role: "Notes & Summaries", color: "#AF52DE" },
    { name: "QBank", role: "PYQs & High-Yield QBanks", color: "var(--mac-orange)" },
    { name: "Tutor", role: "Concept & Doubt Solver", color: "var(--mac-accent)" },
    { name: "Policy", role: "MU / GTU ATKT Ordinances", color: "var(--mac-green)" }
  ];

  return (
    <aside className="flex flex-col gap-3.5">
      {/* Section 1: Today & Overdue Priority Focus */}
      <section className="mac-window animate-mac-fade-up rounded-[22px] p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: "var(--mac-text)" }}
          >
            <CalendarClock className="w-4 h-4" style={{ color: "var(--mac-red)" }} /> Today &amp; Overdue Focus
          </h3>
          <span
            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: "var(--mac-red-soft)", color: "var(--mac-red)" }}
          >
            {priorityTasks.length} Urgent
          </span>
        </div>

        <div className="flex flex-col gap-2 max-h-[215px] overflow-y-auto pr-0.5">
          {priorityTasks.length > 0 ? (
            priorityTasks.map((task) => (
              <TaskItemRow key={task.id} task={task} onToggleTask={props.onToggleTask} />
            ))
          ) : (
            <p className="text-xs py-3 text-center" style={{ color: "var(--mac-muted)" }}>
              All urgent tasks cleared for today!
            </p>
          )}
        </div>
      </section>

      {/* Section 2: Upcoming Sprints & Completed Queue */}
      <section className="mac-window animate-mac-fade-up rounded-[22px] p-3.5 flex flex-col gap-2.5">
        <div className="flex items-center justify-between gap-2">
          <h3
            className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
            style={{ color: "var(--mac-text)" }}
          >
            <ListTodo className="w-4 h-4" style={{ color: "var(--mac-green)" }} /> Upcoming &amp; Completed
          </h3>
          <span
            className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full"
            style={{ backgroundColor: "var(--mac-green-soft)", color: "var(--mac-green)" }}
          >
            <Database className="w-2.5 h-2.5" /> {upcomingAndDoneTasks.length} Queued
          </span>
        </div>

        <div className="flex flex-col gap-2 max-h-[215px] overflow-y-auto pr-0.5">
          {upcomingAndDoneTasks.map((task) => (
            <TaskItemRow key={task.id} task={task} onToggleTask={props.onToggleTask} />
          ))}
        </div>
      </section>

      {/* Section 3: Connected Specialist Agent Mesh */}
      <section className="mac-window animate-mac-fade-up rounded-[22px] p-3.5 flex flex-col gap-2">
        <h3
          className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5"
          style={{ color: "var(--mac-muted)" }}
        >
          <Cpu className="w-4 h-4" style={{ color: "var(--mac-accent)" }} /> Connected Agent Mesh
        </h3>
        <div className="grid grid-cols-2 gap-1.5">
          {agents.map((ag) => (
            <div
              key={ag.name}
              className="px-2.5 py-2 rounded-xl flex items-center gap-2"
              style={{ backgroundColor: "var(--mac-card)", border: "1px solid var(--mac-border)" }}
            >
              <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: ag.color }} />
              <div className="min-w-0">
                <p className="text-[11px] font-bold truncate" style={{ color: "var(--mac-text)" }}>
                  {ag.name}
                </p>
                <p className="text-[10px] truncate" style={{ color: "var(--mac-muted)" }}>
                  {ag.role}
                </p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </aside>
  );
}