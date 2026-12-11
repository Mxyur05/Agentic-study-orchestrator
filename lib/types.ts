export type MaterialBreakdown = {
  bhNotesPercent: number;
  bhNotesPagesRemaining: number;
  bhNotesTotalPages: number;
  pyqsCompleted: number;
  pyqsTotal: number;
  vivaImpsCompleted: number;
  vivaImpsTotal: number;
  qbanksCompleted: number;
  qbanksTotal: number;
};

export type SubjectProgress = {
  subjectCode: string;
  subjectName: string;
  overallPercent: number;
  pagesRemaining: number;
  examInDays: number;
  examDate: string;
  materials: MaterialBreakdown;
};

export type ModuleScore = {
  id: string;
  subjectCode: string;
  subjectName: string;
  moduleNumber: number;
  moduleName: string;
  quizScorePercent: number;
  labScorePercent: number;
  combinedScorePercent: number;
  status: "critical" | "weak" | "moderate" | "strong";
};

export type AgentArtifact = {
  id: string;
  agent: "Pluto" | "Kabir" | "Lilic";
  type: "Pluto Note" | "Kabir QBank" | "Kabir PYQ Pack" | "Kabir VIVA IMP" | "Lilic Doubt";
  subjectCode: string;
  title: string;
  createdAt: string;
  summary: string;
  content: string;
};

export type StudyTask = {
  id: string;
  subjectCode: string;
  title: string;
  scheduledFor: "Overdue" | "Today" | "Tomorrow" | "Day 3" | "This Week";
  durationMinutes: number;
  completed: boolean;
  source: "Seeded" | "Bhai Plan";
};

export type QuizQuestion = {
  id: string;
  subjectCode: string;
  moduleName: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type StudentPersona = {
  id: string;
  name: string;
  tag: string;
  semester: number;
  university: "Mumbai University (MU)" | "Gujarat Technological University (GTU)";
  branch: string;
  atktSubjects: string[];
  readingHoursThisWeek: number;
  targetReadingHours: number;
  studyStreakDays: number;
  subjects: SubjectProgress[];
  moduleScores: ModuleScore[];
  artifacts: AgentArtifact[];
  studyPlan: StudyTask[];
  quizzes: QuizQuestion[];
};

export type ActionCardType =
  | "SCHEDULE_REVISION"
  | "OPEN_PLUTO_NOTE"
  | "OPEN_KABIR_PACK"
  | "START_QUIZ"
  | "ASK_UZI_RULE";

export type ActionCardPayload = {
  id: string;
  type: ActionCardType;
  label: string;
  subtitle: string;
  subjectCode: string;
  artifactId?: string;
  moduleName?: string;
  tasksToInsert?: Array<{
    subjectCode: string;
    title: string;
    scheduledFor: "Today" | "Tomorrow" | "Day 3";
    durationMinutes: number;
  }>;
  uziTopic?: string;
};

export type ToolTraceEntry = {
  toolName: string;
  pillLabel: string;
  args: Record<string, unknown>;
  latencyMs: number;
  validatedInput: boolean;
  validatedOutput: boolean;
  summary: string;
};

export type AgentTrace = {
  toolsCalled: ToolTraceEntry[];
  totalLatencyMs: number;
  tokenUsage: {
    promptTokens: number;
    completionTokens: number;
    totalTokens: number;
  };
  estimatedCostUsd: number;
  fallbackTriggered: boolean;
  primaryModel: string;
  activeModel: string;
  cacheHit: boolean;
};

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  pills?: Array<{ id: string; label: string; done: boolean }>;
  actionCards?: ActionCardPayload[];
  trace?: AgentTrace;
};

export type StoreData = {
  personas: Record<string, StudentPersona>;
};