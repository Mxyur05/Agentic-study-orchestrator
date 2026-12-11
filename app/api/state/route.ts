import { NextRequest } from "next/server";
import { z } from "zod";
import { clearResponseCache } from "@/lib/agent/cache";
import {
  addTasksToPlan,
  getPersona,
  getStore,
  resetStore,
  toggleTaskComplete,
  updateModuleQuizScore
} from "@/lib/store";

export async function GET(req: NextRequest) {
  const studentId = req.nextUrl.searchParams.get("studentId") || "rohan";
  const store = getStore();
  const persona = getPersona(studentId);
  const personasList = Object.values(store.personas).map((p) => ({
    id: p.id,
    name: p.name,
    tag: p.tag,
    semester: p.semester,
    university: p.university
  }));
  return Response.json({ persona, personasList });
}

const MutationSchema = z.discriminatedUnion("type", [
  z.object({
    type: z.literal("ADD_PLAN_TASKS"),
    studentId: z.string(),
    tasks: z.array(
      z.object({
        subjectCode: z.string(),
        title: z.string(),
        scheduledFor: z.enum(["Today", "Tomorrow", "Day 3"]),
        durationMinutes: z.number()
      })
    )
  }),
  z.object({
    type: z.literal("TOGGLE_TASK"),
    studentId: z.string(),
    taskId: z.string()
  }),
  z.object({
    type: z.literal("SUBMIT_QUIZ_SCORE"),
    studentId: z.string(),
    subjectCode: z.string(),
    moduleName: z.string(),
    scorePercent: z.number().min(0).max(100)
  }),
  z.object({
    type: z.literal("RESET_DEMO"),
    studentId: z.string()
  })
]);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const action = MutationSchema.parse(body);

    if (action.type === "ADD_PLAN_TASKS") {
      addTasksToPlan(action.studentId, action.tasks);
      clearResponseCache();
      return Response.json({ ok: true, persona: getPersona(action.studentId) });
    }

    if (action.type === "TOGGLE_TASK") {
      toggleTaskComplete(action.studentId, action.taskId);
      return Response.json({ ok: true, persona: getPersona(action.studentId) });
    }

    if (action.type === "SUBMIT_QUIZ_SCORE") {
      const updated = updateModuleQuizScore(
        action.studentId,
        action.subjectCode,
        action.moduleName,
        action.scorePercent
      );
      clearResponseCache();
      return Response.json({ ok: true, persona: updated });
    }

    if (action.type === "RESET_DEMO") {
      resetStore();
      clearResponseCache();
      return Response.json({ ok: true, persona: getPersona(action.studentId) });
    }

    return Response.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Mutation failed";
    return Response.json({ error: msg }, { status: 400 });
  }
}