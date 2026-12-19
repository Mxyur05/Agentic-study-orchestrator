import {
  addTasksToPlan,
  getPersona
} from "../store";
import {
  DelegateSpecialistInputSchema,
  DelegateSpecialistOutputSchema,
  GetAgentArtifactsInputSchema,
  GetAgentArtifactsOutputSchema,
  GetStudentProgressInputSchema,
  GetStudentProgressOutputSchema,
  GetStudyPlanInputSchema,
  GetStudyPlanOutputSchema,
  GetWeakTopicsInputSchema,
  GetWeakTopicsOutputSchema,
  MutatePlanOrActionInputSchema,
  MutatePlanOrActionOutputSchema
} from "./schemas";
import { runSpecialistHandler } from "./specialists";
import { ActionCardPayload, ToolTraceEntry } from "../types";

function matchSubject(subjectCode: string, subjectName: string, filter?: string): boolean {
  if (!filter || !filter.trim()) return true;
  const f = filter.trim().toLowerCase();
  return (
    subjectCode.toLowerCase() === f ||
    subjectName.toLowerCase().includes(f) ||
    f.includes(subjectCode.toLowerCase())
  );
}

export function executeTool(
  toolName: string,
  rawArgs: Record<string, unknown>
): {
  output: unknown;
  traceEntry: ToolTraceEntry;
  generatedCard?: ActionCardPayload;
} {
  const start = performance.now();

  if (toolName === "get_student_progress") {
    const input = GetStudentProgressInputSchema.parse(rawArgs);
    const persona = getPersona(input.studentId);
    const subjects = persona.subjects.filter((s) =>
      matchSubject(s.subjectCode, s.subjectName, input.subject)
    );
    const result = GetStudentProgressOutputSchema.parse({
      studentId: persona.id,
      studentName: persona.name,
      university: persona.university,
      atktSubjects: persona.atktSubjects,
      readingHoursThisWeek: persona.readingHoursThisWeek,
      targetReadingHours: persona.targetReadingHours,
      studyStreakDays: persona.studyStreakDays,
      subjects: subjects.length > 0 ? subjects : persona.subjects
    });
    const latencyMs = Math.max(4, Math.round(performance.now() - start));
    const first = result.subjects[0];
    const pillLabel = first
      ? `Checking ${first.subjectCode} material progress & remaining pages...`
      : "Checking subject material progress & reading streak...";
    return {
      output: result,
      traceEntry: {
        toolName,
        pillLabel,
        args: input,
        latencyMs,
        validatedInput: true,
        validatedOutput: true,
        summary: first
          ? `${first.subjectCode}: ${first.overallPercent}% read (${first.pagesRemaining} pages left)`
          : `Loaded ${result.subjects.length} subjects`
      }
    };
  }

  if (toolName === "get_weak_topics") {
    const input = GetWeakTopicsInputSchema.parse(rawArgs);
    const persona = getPersona(input.studentId);
    const filtered = persona.moduleScores
      .filter((m) => matchSubject(m.subjectCode, m.subjectName, input.subject))
      .sort((a, b) => a.combinedScorePercent - b.combinedScorePercent);

    const result = GetWeakTopicsOutputSchema.parse({
      studentId: persona.id,
      weakestModules: filtered.length > 0 ? filtered : persona.moduleScores
    });
    const latencyMs = Math.max(3, Math.round(performance.now() - start));
    const topWeak = result.weakestModules[0];
    const pillLabel = input.subject
      ? `Checking ${input.subject.toUpperCase()} quiz & lab scores...`
      : "Ranking weakest modules across all subjects...";
    return {
      output: result,
      traceEntry: {
        toolName,
        pillLabel,
        args: input,
        latencyMs,
        validatedInput: true,
        validatedOutput: true,
        summary: topWeak
          ? `Weakest: ${topWeak.subjectCode} ${topWeak.moduleName} (${topWeak.combinedScorePercent}%)`
          : "No weak modules"
      }
    };
  }

  if (toolName === "get_agent_artifacts") {
    const input = GetAgentArtifactsInputSchema.parse(rawArgs);
    const persona = getPersona(input.studentId);
    const artifacts = persona.artifacts.filter((a) =>
      matchSubject(a.subjectCode, a.subjectCode, input.subject)
    );
    const result = GetAgentArtifactsOutputSchema.parse({
      studentId: persona.id,
      totalArtifacts: artifacts.length,
      artifacts: artifacts.map(({ id, agent, type, subjectCode, title, createdAt, summary }) => ({
        id,
        agent,
        type,
        subjectCode,
        title,
        createdAt,
        summary
      }))
    });
    const latencyMs = Math.max(3, Math.round(performance.now() - start));
    return {
      output: result,
      traceEntry: {
        toolName,
        pillLabel: "Looking up your saved notes & QBank packs...",
        args: input,
        latencyMs,
        validatedInput: true,
        validatedOutput: true,
        summary: `Found ${result.totalArtifacts} saved Notes/QBank/Tutor artifacts`
      }
    };
  }

  if (toolName === "get_study_plan") {
    const input = GetStudyPlanInputSchema.parse(rawArgs);
    const persona = getPersona(input.studentId);
    const tasks = persona.studyPlan.filter((t) => {
      if (input.range === "today") {
        return t.scheduledFor === "Overdue" || t.scheduledFor === "Today";
      }
      if (input.range === "3days") {
        return ["Overdue", "Today", "Tomorrow", "Day 3"].includes(t.scheduledFor);
      }
      return true;
    });
    const result = GetStudyPlanOutputSchema.parse({
      studentId: persona.id,
      range: input.range,
      overdueCount: persona.studyPlan.filter((t) => t.scheduledFor === "Overdue" && !t.completed).length,
      tasks,
      upcomingExams: persona.subjects.map((s) => ({
        subjectCode: s.subjectCode,
        subjectName: s.subjectName,
        examInDays: s.examInDays,
        examDate: s.examDate
      }))
    });
    const latencyMs = Math.max(3, Math.round(performance.now() - start));
    return {
      output: result,
      traceEntry: {
        toolName,
        pillLabel: "Inspecting your study schedule & overdue tasks...",
        args: input,
        latencyMs,
        validatedInput: true,
        validatedOutput: true,
        summary: `${result.tasks.length} tasks (${result.overdueCount} overdue)`
      }
    };
  }

  if (toolName === "delegate_to_specialist") {
    const input = DelegateSpecialistInputSchema.parse(rawArgs);
    const rawOut = runSpecialistHandler(input);
    const result = DelegateSpecialistOutputSchema.parse(rawOut);
    const latencyMs = Math.max(5, Math.round(performance.now() - start));
    const pillMap = {
      Policy: "Consulting Policy Agent on university & ATKT passing rules...",
      QBank: "Delegating to QBank Agent for high-yield QBank & PYQ patterns...",
      Tutor: "Consulting Tutor Agent for deep concept breakdown..."
    };
    return {
      output: result,
      traceEntry: {
        toolName,
        pillLabel: pillMap[input.specialist],
        args: input,
        latencyMs,
        validatedInput: true,
        validatedOutput: true,
        summary: `${result.specialist} specialist handoff completed`
      }
    };
  }

  if (toolName === "mutate_study_plan_or_recommend_action") {
    const input = MutatePlanOrActionInputSchema.parse(rawArgs);
    let persisted = false;
    if (input.persistImmediately && input.tasksToInsert && input.tasksToInsert.length > 0) {
      addTasksToPlan(input.studentId, input.tasksToInsert);
      persisted = true;
    }
    const card: ActionCardPayload = {
      id: `card-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      type: input.actionType,
      label: input.title,
      subtitle: input.subtitle,
      subjectCode: input.subjectCode,
      artifactId: input.artifactId,
      moduleName: input.moduleName,
      tasksToInsert: input.tasksToInsert
    };
    const result = MutatePlanOrActionOutputSchema.parse({
      persisted,
      actionCard: card
    });
    const latencyMs = Math.max(4, Math.round(performance.now() - start));
    return {
      output: result,
      generatedCard: card,
      traceEntry: {
        toolName,
        pillLabel: "Preparing actionable study plan & revision cards...",
        args: input,
        latencyMs,
        validatedInput: true,
        validatedOutput: true,
        summary: `Prepared Action Card: ${card.label}`
      }
    };
  }

  throw new Error(`Unknown tool: ${toolName}`);
}