import { z } from "zod";

export const GetStudentProgressInputSchema = z.object({
  studentId: z.string().min(1),
  subject: z.string().optional()
});

export const GetStudentProgressOutputSchema = z.object({
  studentId: z.string(),
  studentName: z.string(),
  university: z.string(),
  atktSubjects: z.array(z.string()),
  readingHoursThisWeek: z.number(),
  targetReadingHours: z.number(),
  studyStreakDays: z.number(),
  subjects: z.array(
    z.object({
      subjectCode: z.string(),
      subjectName: z.string(),
      overallPercent: z.number(),
      pagesRemaining: z.number(),
      examInDays: z.number(),
      examDate: z.string(),
      materials: z.object({
        bhNotesPercent: z.number(),
        bhNotesPagesRemaining: z.number(),
        bhNotesTotalPages: z.number(),
        pyqsCompleted: z.number(),
        pyqsTotal: z.number(),
        vivaImpsCompleted: z.number(),
        vivaImpsTotal: z.number(),
        qbanksCompleted: z.number(),
        qbanksTotal: z.number()
      })
    })
  )
});

export const GetWeakTopicsInputSchema = z.object({
  studentId: z.string().min(1),
  subject: z.string().optional()
});

export const GetWeakTopicsOutputSchema = z.object({
  studentId: z.string(),
  weakestModules: z.array(
    z.object({
      subjectCode: z.string(),
      subjectName: z.string(),
      moduleNumber: z.number(),
      moduleName: z.string(),
      quizScorePercent: z.number(),
      labScorePercent: z.number(),
      combinedScorePercent: z.number(),
      status: z.enum(["critical", "weak", "moderate", "strong"])
    })
  )
});

export const GetAgentArtifactsInputSchema = z.object({
  studentId: z.string().min(1),
  subject: z.string().optional()
});

export const GetAgentArtifactsOutputSchema = z.object({
  studentId: z.string(),
  totalArtifacts: z.number(),
  artifacts: z.array(
    z.object({
      id: z.string(),
      agent: z.enum(["Notes", "QBank", "Tutor"]),
      type: z.string(),
      subjectCode: z.string(),
      title: z.string(),
      createdAt: z.string(),
      summary: z.string()
    })
  )
});

export const GetStudyPlanInputSchema = z.object({
  studentId: z.string().min(1),
  range: z.enum(["today", "3days", "week"]).default("3days")
});

export const GetStudyPlanOutputSchema = z.object({
  studentId: z.string(),
  range: z.string(),
  overdueCount: z.number(),
  tasks: z.array(
    z.object({
      id: z.string(),
      subjectCode: z.string(),
      title: z.string(),
      scheduledFor: z.string(),
      durationMinutes: z.number(),
      completed: z.boolean(),
      source: z.string()
    })
  ),
  upcomingExams: z.array(
    z.object({
      subjectCode: z.string(),
      subjectName: z.string(),
      examInDays: z.number(),
      examDate: z.string()
    })
  )
});

export const MutatePlanOrActionInputSchema = z.object({
  studentId: z.string().min(1),
  actionType: z.enum([
    "SCHEDULE_REVISION",
    "OPEN_STUDY_NOTE",
    "OPEN_QBANK_PACK",
    "START_QUIZ",
    "ASK_POLICY_RULE"
  ]),
  subjectCode: z.string().min(1),
  title: z.string().min(1),
  subtitle: z.string().min(1),
  artifactId: z.string().optional(),
  moduleName: z.string().optional(),
  persistImmediately: z.boolean().default(false),
  tasksToInsert: z
    .array(
      z.object({
        subjectCode: z.string(),
        title: z.string(),
        scheduledFor: z.enum(["Today", "Tomorrow", "Day 3"]),
        durationMinutes: z.number()
      })
    )
    .optional()
});

export const MutatePlanOrActionOutputSchema = z.object({
  persisted: z.boolean(),
  actionCard: z.object({
    id: z.string(),
    type: z.enum([
      "SCHEDULE_REVISION",
      "OPEN_STUDY_NOTE",
      "OPEN_QBANK_PACK",
      "START_QUIZ",
      "ASK_POLICY_RULE"
    ]),
    label: z.string(),
    subtitle: z.string(),
    subjectCode: z.string(),
    artifactId: z.string().optional(),
    moduleName: z.string().optional(),
    tasksToInsert: z
      .array(
        z.object({
          subjectCode: z.string(),
          title: z.string(),
          scheduledFor: z.enum(["Today", "Tomorrow", "Day 3"]),
          durationMinutes: z.number()
        })
      )
      .optional()
  })
});

export const DelegateSpecialistInputSchema = z.object({
  studentId: z.string().min(1),
  specialist: z.enum(["Policy", "QBank", "Tutor"]),
  subjectCode: z.string().optional(),
  query: z.string().min(1)
});

export const DelegateSpecialistOutputSchema = z.object({
  specialist: z.enum(["Policy", "QBank", "Tutor"]),
  role: z.string(),
  guidance: z.string(),
  ruleHighlights: z.array(z.string())
});