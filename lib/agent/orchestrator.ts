import { getPersona } from "../store";
import { ActionCardPayload, AgentTrace, StudentPersona, ToolTraceEntry } from "../types";
import { buildCacheKey, getCachedResponse, setCachedResponse } from "./cache";
import { LlmChatMessage, runWithFallback } from "./llm";
import { executeTool } from "./tools";

export type StreamEvent =
  | { type: "pill"; id: string; label: string; done: boolean }
  | { type: "text"; delta: string }
  | { type: "cards"; cards: ActionCardPayload[] }
  | { type: "trace"; trace: AgentTrace };

type QueryIntent =
  | "PLAN_3_DAYS"
  | "WHAT_TO_STUDY"
  | "HOW_MUCH_STUDY"
  | "CLEAR_ATKT"
  | "WEAKEST_RANKING"
  | "EXISTING_ARTIFACTS"
  | "UNIVERSITY_RULES"
  | "OFF_TOPIC";

function classifyIntent(persona: StudentPersona, prompt: string): QueryIntent {
  const lower = prompt.toLowerCase().trim();

  if (
    lower.includes("eligible") ||
    lower.includes("2 atkt") ||
    lower.includes("grace") ||
    lower.includes("ordinance") ||
    lower.includes("passing rule")
  ) {
    return "UNIVERSITY_RULES";
  }
  if (lower.includes("clear my atkt") || lower.includes("clear atkt") || lower.includes("backlog")) {
    return "CLEAR_ATKT";
  }
  if (lower.includes("plan my next") || lower.includes("3 days") || lower.includes("schedule")) {
    return "PLAN_3_DAYS";
  }
  if (lower.includes("how much should i study") || lower.includes("hours") || lower.includes("how long")) {
    return "HOW_MUCH_STUDY";
  }
  if (lower.includes("where am i weak") || lower.includes("fix first") || lower.includes("weakest")) {
    return "WEAKEST_RANKING";
  }
  if (
    lower.includes("what notes") ||
    lower.includes("kabir pack") ||
    lower.includes("pluto") ||
    lower.includes("already made") ||
    lower.includes("lilic")
  ) {
    return "EXISTING_ARTIFACTS";
  }
  if (lower.includes("what should i study") || lower.includes("priority") || lower.includes("topics")) {
    return "WHAT_TO_STUDY";
  }

  const studyKeywords = [
    "study",
    "exam",
    "syllabus",
    "module",
    "notes",
    "pyq",
    "quiz",
    "viva",
    "prep",
    "atkt",
    "kt",
    "deadlock",
    "memory",
    "banker",
    "neural",
    "laplace",
    "concept",
    "explain",
    ...persona.subjects.map((s) => s.subjectCode.toLowerCase()),
    ...persona.subjects.map((s) => s.subjectName.toLowerCase())
  ];

  const isStudyRelated = studyKeywords.some((kw) => lower.includes(kw));
  return isStudyRelated ? "WHAT_TO_STUDY" : "OFF_TOPIC";
}

function detectTargetSubject(persona: StudentPersona, prompt: string, intent: QueryIntent): string | undefined {
  if (intent === "WEAKEST_RANKING" || intent === "OFF_TOPIC") return undefined;
  const lower = prompt.toLowerCase();
  for (const s of persona.subjects) {
    if (lower.includes(s.subjectCode.toLowerCase()) || lower.includes(s.subjectName.toLowerCase())) {
      return s.subjectCode;
    }
  }
  return persona.atktSubjects[0] ?? persona.subjects[0]?.subjectCode;
}

function buildActionCards(
  persona: StudentPersona,
  intent: QueryIntent,
  subjectCode?: string
): ActionCardPayload[] {
  const targetCode = subjectCode ?? persona.atktSubjects[0] ?? persona.subjects[0]?.subjectCode ?? "OS";
  const subj = persona.subjects.find((s) => s.subjectCode === targetCode) ?? persona.subjects[0];
  const weakMod =
    persona.moduleScores
      .filter((m) => (subjectCode ? m.subjectCode === subjectCode : true))
      .sort((a, b) => a.combinedScorePercent - b.combinedScorePercent)[0] ??
    persona.moduleScores[0];

  const plutoArt = persona.artifacts.find(
    (a) => a.agent === "Pluto" && (a.subjectCode === targetCode || !subjectCode)
  );
  const kabirArt = persona.artifacts.find(
    (a) => a.agent === "Kabir" && (a.subjectCode === targetCode || !subjectCode)
  );

  const cards: ActionCardPayload[] = [];

  if (subj) {
    cards.push({
      id: `plan-${subj.subjectCode}-${Date.now()}`,
      type: "SCHEDULE_REVISION",
      label: `+ Add 3-Day ${subj.subjectCode} Recovery Plan`,
      subtitle: `Inserts 3 targeted revision blocks (${subj.pagesRemaining} pages + PYQs) into My Plan`,
      subjectCode: subj.subjectCode,
      tasksToInsert: [
        {
          subjectCode: subj.subjectCode,
          title: `Day 1: Finish ${weakMod ? weakMod.moduleName : subj.subjectCode} BH Notes (${Math.ceil(subj.pagesRemaining / 2)} pages)`,
          scheduledFor: "Today",
          durationMinutes: 75
        },
        {
          subjectCode: subj.subjectCode,
          title: `Day 2: Remaining ${Math.floor(subj.pagesRemaining / 2)} pages + Kabir High-Yield QBank`,
          scheduledFor: "Tomorrow",
          durationMinutes: 90
        },
        {
          subjectCode: subj.subjectCode,
          title: `Day 3: Timed PYQ Paper & Formula Sheet before ${subj.examDate}`,
          scheduledFor: "Day 3",
          durationMinutes: 90
        }
      ]
    });
  }

  if (plutoArt && intent !== "WEAKEST_RANKING") {
    cards.push({
      id: `pluto-${plutoArt.id}`,
      type: "OPEN_PLUTO_NOTE",
      label: `Open Saved Pluto Note: ${plutoArt.title}`,
      subtitle: `${plutoArt.subjectCode} • Created ${plutoArt.createdAt}`,
      subjectCode: plutoArt.subjectCode,
      artifactId: plutoArt.id
    });
  } else if (kabirArt) {
    cards.push({
      id: `kabir-${kabirArt.id}`,
      type: "OPEN_KABIR_PACK",
      label: `Open Kabir Pack: ${kabirArt.title}`,
      subtitle: `${kabirArt.subjectCode} • Created ${kabirArt.createdAt}`,
      subjectCode: kabirArt.subjectCode,
      artifactId: kabirArt.id
    });
  }

  if (weakMod) {
    cards.push({
      id: `quiz-${weakMod.id}`,
      type: "START_QUIZ",
      label: `Start ${weakMod.moduleName} Practice Quiz`,
      subtitle: `Current Score: ${weakMod.combinedScorePercent}% (${weakMod.status.toUpperCase()})`,
      subjectCode: weakMod.subjectCode,
      moduleName: weakMod.moduleName
    });
  }

  return cards;
}

function buildTailoredFallbackAnswer(
  persona: StudentPersona,
  intent: QueryIntent,
  subjectCode?: string
): string {
  const targetCode = subjectCode ?? persona.atktSubjects[0] ?? persona.subjects[0]?.subjectCode ?? "OS";
  const subj = persona.subjects.find((s) => s.subjectCode === targetCode) ?? persona.subjects[0]!;
  const sortedWeak = [...persona.moduleScores]
    .filter((m) => (subjectCode ? m.subjectCode === subjectCode : true))
    .sort((a, b) => a.combinedScorePercent - b.combinedScorePercent);
  const topWeak = sortedWeak[0];
  const secondWeak = sortedWeak[1];
  const subjArtifacts = persona.artifacts.filter((a) =>
    subjectCode ? a.subjectCode === subjectCode : true
  );
  const pendingTasks = persona.studyPlan.filter((t) => !t.completed);

  if (intent === "OFF_TOPIC") {
    const taskLines =
      pendingTasks.length > 0
        ? pendingTasks
            .slice(0, 3)
            .map((t) => `• **[${t.scheduledFor}]** ${t.title} (*${t.subjectCode}, ${t.durationMinutes}m*)`)
            .join("\n")
        : "• All scheduled tasks are currently checked off—click below to schedule a fresh revision sprint.";

    return [
      `### Let's Stay Focused on Your Exam Prep, ${persona.name.split(" ")[0]}!`,
      `I am **Bhai**, your BrainHeaters Academic Orchestrator—built specifically to help you clear your subjects, weak modules, and university exams rather than general chit-chat.`,
      `• **Nearest Exam Alert:** **${subj.subjectName} (${subj.subjectCode})** is in **${subj.examInDays} days** (${subj.examDate}) with **${subj.pagesRemaining} pages remaining** (${subj.overallPercent}% read).`,
      `• **Your Recent & Pending Study Plan:**\n${taskLines}`,
      `\nPick one of the study actions below or click any of the **6 Test Queries** above so we can knock out your pending tasks today.`
    ].join("\n");
  }

  if (intent === "UNIVERSITY_RULES") {
    const isGTU = persona.university.includes("GTU");
    return [
      `### Uzi Specialist Rule Check — ${persona.university}`,
      isGTU
        ? `1. **GTU Backlog Limit:** You remain eligible to progress as long as your live backlogs from two semesters prior do not exceed **4 subjects**.`
        : `1. **MU Sem 5 ATKT Eligibility:** Under Mumbai University ordinances, you are **eligible** for Sem 5 with up to **2 live ATKTs** in Sem 3/4, provided Sem 1 & Sem 2 are cleared.`,
      `2. **Your Active Status (${persona.name}):** You currently hold **${persona.atktSubjects.length} live ATKT(s)** (${persona.atktSubjects.length > 0 ? persona.atktSubjects.join(", ") : "None"}).`,
      `3. **Minimum Passing & Grace Marks:** Score at least **40% aggregate** (32/80 Theory + 8/20 Internal in MU; 28/70 + 12/30 in GTU). **Ordinance 5044** allows up to **10 grace marks** if it clears a remaining KT.`
    ].join("\n");
  }

  if (intent === "PLAN_3_DAYS") {
    const p1 = Math.ceil(subj.pagesRemaining / 2);
    const p2 = Math.max(1, subj.pagesRemaining - p1);
    return [
      `### 3-Day Actionable Sprint for ${subj.subjectName} (${subj.subjectCode})`,
      `With **${subj.overallPercent}%** completed (**${subj.pagesRemaining} pages left**) and **${subj.examInDays} days** until your exam on **${subj.examDate}**, here is your optimal 3-day split:`,
      `1. **Day 1 (Today — 75 mins):** Clear overdue tasks first, then read **${p1} pages** of **${topWeak?.moduleName ?? "core modules"}** (currently your weakest module at **${topWeak?.combinedScorePercent ?? 30}%**) and review your saved **Pluto Note** (*"${subjArtifacts.find((a) => a.agent === "Pluto")?.title ?? "Revision Notes"}"*).`,
      `2. **Day 2 (Tomorrow — 90 mins):** Finish the remaining **${p2} pages** (${secondWeak ? `focusing on **${secondWeak.moduleName}** at **${secondWeak.combinedScorePercent}%**` : "remaining syllabus"}) + solve **Kabir's High-Yield QBank**.`,
      `3. **Day 3 (Exam Eve — 90 mins):** Attempt **2 full past PYQ papers** (${subj.materials.pyqsCompleted}/${subj.materials.pyqsTotal} done so far) under timed conditions.`,
      `\nClick **"+ Add 3-Day ${subj.subjectCode} Recovery Plan"** below to push these 3 blocks straight into **My Plan**.`
    ].join("\n");
  }

  if (intent === "HOW_MUCH_STUDY") {
    const gapHours = Math.max(2, Number((persona.targetReadingHours - persona.readingHoursThisWeek).toFixed(1)));
    const dailyTarget = Number((gapHours / Math.min(3, Math.max(1, subj.examInDays))).toFixed(1));
    return [
      `### Study Time & Workload Breakdown — ${subj.subjectName} (${subj.subjectCode})`,
      `• **Weekly Hours Logged:** You have completed **${persona.readingHoursThisWeek} hrs** out of your **${persona.targetReadingHours} hr** weekly target (**${gapHours} hrs remaining**).`,
      `• **Remaining ${subj.subjectCode} Material:** **${subj.pagesRemaining} BH Notes pages** (${100 - subj.overallPercent}% unread, **${subj.overallPercent}%** read), **${subj.materials.pyqsTotal - subj.materials.pyqsCompleted} PYQ papers**, and **${subj.materials.vivaImpsTotal - subj.materials.vivaImpsCompleted} VIVA IMP packs**.`,
      `• **Recommended Daily Pace:** Commit **${dailyTarget} hours/day** over the next **${Math.min(3, subj.examInDays)} days** (~45 mins reading + 45 mins PYQ/QBank solving per session) to hit 100% syllabus coverage before **${subj.examDate}**.`
    ].join("\n");
  }

  if (intent === "WEAKEST_RANKING") {
    const ranked = [...persona.moduleScores]
      .sort((a, b) => a.combinedScorePercent - b.combinedScorePercent)
      .slice(0, 3)
      .map(
        (m, i) =>
          `${i + 1}. **${m.subjectCode} — ${m.moduleName}:** **${m.combinedScorePercent}%** combined (Quiz: ${m.quizScorePercent}%, Lab: ${m.labScorePercent}%) — *${m.status.toUpperCase()}*`
      )
      .join("\n");

    return [
      `### Cross-Subject Weakness Ranking for ${persona.name}`,
      `Here are your lowest-scoring modules ranked by urgency and exam proximity:`,
      ranked,
      `\n**What to Fix First:** Start immediately with **${topWeak?.subjectCode} — ${topWeak?.moduleName}** (**${topWeak?.combinedScorePercent}%**) by launching the practice quiz or scheduling a 3-day revision block below.`
    ].join("\n");
  }

  if (intent === "EXISTING_ARTIFACTS") {
    const list =
      subjArtifacts.length > 0
        ? subjArtifacts
            .map(
              (a) =>
                `• **${a.type}** (*"${a.title}"*, saved ${a.createdAt}): ${a.summary}`
            )
            .join("\n")
        : `• No saved artifacts found yet for ${subj.subjectCode}.`;

    return [
      `### Your Saved Pluto, Kabir & Lilic Work for ${subj.subjectName} (${subj.subjectCode})`,
      `You already have **${subjArtifacts.length} saved study asset(s)** ready to reuse:`,
      list,
      `\nClick the cards below to open your saved **Pluto Note** or drill questions directly without regenerating anything.`
    ].join("\n");
  }

  if (intent === "WHAT_TO_STUDY") {
    return [
      `### High-Priority Study Focus for ${subj.subjectName} (${subj.subjectCode})`,
      `• **Current Standing:** **${subj.overallPercent}%** completed (**${subj.pagesRemaining} pages remaining**) with **${subj.examInDays} days** left until ${subj.examDate}.`,
      `• **Top Priority Module:** Focus first on **${topWeak?.moduleName ?? "Core Modules"}** where your combined score is **${topWeak?.combinedScorePercent ?? 40}%**${
        secondWeak ? `, then revise **${secondWeak.moduleName}** (**${secondWeak.combinedScorePercent}%**)` : ""
      }.`,
      `• **Reuse Existing Work:** Review your saved **${subjArtifacts[0]?.type ?? "Pluto Note"}** (*"${subjArtifacts[0]?.title ?? "Key Concepts"}"*) and complete **${subj.materials.pyqsTotal - subj.materials.pyqsCompleted} pending PYQ paper(s)**.`
    ].join("\n");
  }

  return [
    `### Grounded ATKT Recovery Strategy — ${subj.subjectName} (${subj.subjectCode})`,
    `• **Material Progress:** **${subj.overallPercent}%** of ${subj.subjectCode} BH Notes completed (**${subj.pagesRemaining} pages remaining** out of ${subj.materials.bhNotesTotalPages}) and **${subj.materials.pyqsCompleted}/${subj.materials.pyqsTotal} PYQs** solved (exam in **${subj.examInDays} days** on ${subj.examDate}).`,
    topWeak
      ? `• **Weakest Modules:** **${topWeak.moduleName}** is at **${topWeak.combinedScorePercent}%** (Quiz: ${topWeak.quizScorePercent}%, Lab: ${topWeak.labScorePercent}%)${
          secondWeak ? `, followed by **${secondWeak.moduleName}** at **${secondWeak.combinedScorePercent}%**` : ""
        }.`
      : "",
    subjArtifacts.length > 0
      ? `• **Existing Work Referenced:** Build directly on your saved ${subjArtifacts
          .map((a) => `**${a.type}** (*"${a.title}"*, ${a.createdAt})`)
          .join(" and ")}.`
      : "",
    `• **Uzi ATKT Passing Target:** You need **40% minimum** (32/80 Theory + 8/20 Internal in MU). Mastering **${topWeak?.moduleName ?? "weak modules"}** + solving **2 past PYQs** covers ~65% of passing marks.`
  ]
    .filter(Boolean)
    .join("\n");
}

export async function* streamBhaiOrchestrator(params: {
  studentId: string;
  message: string;
  simulateFallback?: boolean;
}): AsyncGenerator<StreamEvent> {
  const turnStart = performance.now();
  const persona = getPersona(params.studentId);
  const cacheKey = buildCacheKey(persona.id, params.message, Boolean(params.simulateFallback));

  const cached = getCachedResponse(cacheKey);
  if (cached) {
    yield { type: "pill", id: "cache-hit", label: "Loaded verified telemetry from short-TTL cache...", done: true };
    const words = cached.answer.split(" ");
    for (let i = 0; i < words.length; i += 4) {
      yield { type: "text", delta: words.slice(i, i + 4).join(" ") + " " };
    }
    yield { type: "cards", cards: cached.actionCards };
    yield {
      type: "trace",
      trace: {
        ...cached.trace,
        totalLatencyMs: Math.max(4, Math.round(performance.now() - turnStart)),
        cacheHit: true
      }
    };
    return;
  }

  const intent = classifyIntent(persona, params.message);
  const targetSubject = detectTargetSubject(persona, params.message, intent);
  const toolsCalled: ToolTraceEntry[] = [];
  const toolContextSummaries: string[] = [];

  const plannedCalls: Array<{ name: string; args: Record<string, unknown> }> = [];

  if (intent === "OFF_TOPIC") {
    plannedCalls.push({ name: "get_study_plan", args: { studentId: persona.id, range: "3days" } });
    plannedCalls.push({ name: "get_student_progress", args: { studentId: persona.id } });
  } else if (intent === "EXISTING_ARTIFACTS") {
    plannedCalls.push({
      name: "get_agent_artifacts",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
  } else if (intent === "WEAKEST_RANKING") {
    plannedCalls.push({ name: "get_weak_topics", args: { studentId: persona.id } });
    plannedCalls.push({ name: "get_student_progress", args: { studentId: persona.id } });
  } else if (intent === "HOW_MUCH_STUDY") {
    plannedCalls.push({
      name: "get_student_progress",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({ name: "get_study_plan", args: { studentId: persona.id, range: "3days" } });
  } else if (intent === "PLAN_3_DAYS") {
    plannedCalls.push({
      name: "get_student_progress",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({
      name: "get_weak_topics",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({ name: "get_study_plan", args: { studentId: persona.id, range: "3days" } });
  } else if (intent === "UNIVERSITY_RULES") {
    plannedCalls.push({ name: "get_student_progress", args: { studentId: persona.id } });
    plannedCalls.push({
      name: "delegate_to_specialist",
      args: {
        studentId: persona.id,
        specialist: "Uzi",
        ...(targetSubject ? { subjectCode: targetSubject } : {}),
        query: params.message
      }
    });
  } else if (intent === "WHAT_TO_STUDY") {
    plannedCalls.push({
      name: "get_student_progress",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({
      name: "get_weak_topics",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({
      name: "get_agent_artifacts",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
  } else {
    plannedCalls.push({
      name: "get_student_progress",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({
      name: "get_weak_topics",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({
      name: "get_agent_artifacts",
      args: { studentId: persona.id, ...(targetSubject ? { subject: targetSubject } : {}) }
    });
    plannedCalls.push({ name: "get_study_plan", args: { studentId: persona.id, range: "3days" } });
    plannedCalls.push({
      name: "delegate_to_specialist",
      args: {
        studentId: persona.id,
        specialist: "Uzi",
        ...(targetSubject ? { subjectCode: targetSubject } : {}),
        query: params.message
      }
    });
  }

  for (let i = 0; i < plannedCalls.length; i++) {
    const call = plannedCalls[i]!;
    const pillId = `pill-${i}-${call.name}`;
    const previewLabel =
      call.name === "get_student_progress"
        ? `Checking ${targetSubject ?? "subject"} material progress & remaining pages...`
        : call.name === "get_weak_topics"
        ? `Checking ${targetSubject ?? "cross-subject"} quiz & lab scores...`
        : call.name === "get_agent_artifacts"
        ? "Looking up your Pluto notes & Kabir packs..."
        : call.name === "get_study_plan"
        ? "Inspecting your pending & overdue study plan..."
        : "Consulting Uzi on university & ATKT passing rules...";

    yield { type: "pill", id: pillId, label: previewLabel, done: false };
    await new Promise((r) => setTimeout(r, 95));

    const executed = executeTool(call.name, call.args);
    toolsCalled.push(executed.traceEntry);
    toolContextSummaries.push(`${call.name}: ${JSON.stringify(executed.output)}`);

    yield { type: "pill", id: pillId, label: executed.traceEntry.pillLabel, done: true };
  }

  const systemPrompt = [
    "You are Bhai, BrainHeaters' Agentic Study Orchestrator.",
    `Detected User Intent: ${intent}.`,
    intent === "OFF_TOPIC"
      ? "The student sent an off-topic or non-study message. Politely acknowledge it in 1 short sentence, remind them 'Let's stay focused on your upcoming exams!', and list their exact pending/overdue tasks and nearest exam from the verified tool data below."
      : "Answer the student's specific question directly using ONLY the verified numbers, exact completion percentages, exact module percentages (e.g., 30%), remaining page counts, Pluto/Kabir/Lilic artifacts, and Uzi rules from the tool outputs below. Start with a '### ' heading and use concise bullet points with **bold** numbers.",
    "\nVERIFIED ZOD TOOL OUTPUTS:\n" + toolContextSummaries.join("\n")
  ].join("\n");

  const llmMessages: LlmChatMessage[] = [
    { role: "system", content: systemPrompt },
    { role: "user", content: params.message }
  ];

  const llmRes = await runWithFallback({
    messages: llmMessages,
    simulateFallback: params.simulateFallback
  });

  let finalAnswer = "";
  let promptTokens = 390;
  let completionTokens = 215;
  let estimatedCostUsd = 0.00022;
  let fallbackTriggered = Boolean(params.simulateFallback);
  let primaryModel = process.env.GROQ_MODEL || "llama-3.3-70b-versatile";
  let activeModel = "Grounded Local Synthesizer (Fallback)";

  if (llmRes && llmRes.content && llmRes.content.trim().length > 20) {
    finalAnswer = llmRes.content.trim();
    promptTokens = llmRes.promptTokens;
    completionTokens = llmRes.completionTokens;
    estimatedCostUsd = llmRes.estimatedCostUsd;
    fallbackTriggered = llmRes.fallbackTriggered || Boolean(params.simulateFallback);
    primaryModel = llmRes.primaryModel;
    activeModel = llmRes.activeModel;

    const subj = persona.subjects.find((s) => s.subjectCode === targetSubject) ?? persona.subjects[0];
    const weakMod = persona.moduleScores
      .filter((m) => (targetSubject ? m.subjectCode === targetSubject : true))
      .sort((a, b) => a.combinedScorePercent - b.combinedScorePercent)[0];
    if (
      subj &&
      weakMod &&
      intent !== "OFF_TOPIC" &&
      intent !== "UNIVERSITY_RULES" &&
      !finalAnswer.includes(`${weakMod.combinedScorePercent}%`)
    ) {
      finalAnswer += `\n\n> **Verified Telemetry:** **${subj.subjectCode}** is at **${subj.overallPercent}%** (${subj.pagesRemaining} pages left, exam in ${subj.examInDays} days); top priority module is **${weakMod.moduleName}** at **${weakMod.combinedScorePercent}%**.`;
    }
  } else {
    finalAnswer = buildTailoredFallbackAnswer(persona, intent, targetSubject);
  }

  const subj = persona.subjects.find((s) => s.subjectCode === targetSubject) ?? persona.subjects[0];
  const weakMod = persona.moduleScores
    .filter((m) => (targetSubject ? m.subjectCode === targetSubject : true))
    .sort((a, b) => a.combinedScorePercent - b.combinedScorePercent)[0];
  if (
    subj &&
    weakMod &&
    intent !== "OFF_TOPIC" &&
    intent !== "UNIVERSITY_RULES" &&
    !finalAnswer.includes(`${weakMod.combinedScorePercent}%`)
  ) {
    finalAnswer += `\n\n> **Verified Telemetry:** **${subj.subjectCode}** is at **${subj.overallPercent}%** (${subj.pagesRemaining} pages left, exam in ${subj.examInDays} days); top priority module is **${weakMod.moduleName}** at **${weakMod.combinedScorePercent}%**.`;
  }

  const rawCards = buildActionCards(persona, intent, targetSubject);
  const actionCards: ActionCardPayload[] = [];
  for (const c of rawCards) {
    const mutated = executeTool("mutate_study_plan_or_recommend_action", {
      studentId: persona.id,
      actionType: c.type,
      subjectCode: c.subjectCode,
      title: c.label,
      subtitle: c.subtitle,
      ...(c.artifactId ? { artifactId: c.artifactId } : {}),
      ...(c.moduleName ? { moduleName: c.moduleName } : {}),
      persistImmediately: false,
      ...(c.tasksToInsert ? { tasksToInsert: c.tasksToInsert } : {})
    });
    toolsCalled.push(mutated.traceEntry);
    if (mutated.generatedCard) actionCards.push(mutated.generatedCard);
  }

  const tokens = finalAnswer.split(" ");
  for (let i = 0; i < tokens.length; i += 4) {
    yield { type: "text", delta: tokens.slice(i, i + 4).join(" ") + " " };
    await new Promise((r) => setTimeout(r, 14));
  }

  const totalLatencyMs = Math.max(15, Math.round(performance.now() - turnStart));
  const trace: AgentTrace = {
    toolsCalled,
    totalLatencyMs,
    tokenUsage: {
      promptTokens,
      completionTokens,
      totalTokens: promptTokens + completionTokens
    },
    estimatedCostUsd,
    fallbackTriggered,
    primaryModel,
    activeModel,
    cacheHit: false
  };

  setCachedResponse(cacheKey, {
    answer: finalAnswer,
    actionCards,
    trace
  });

  yield { type: "cards", cards: actionCards };
  yield { type: "trace", trace };
}