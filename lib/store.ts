import fs from "fs";
import path from "path";
import { StoreData, StudentPersona, StudyTask } from "./types";

const DATA_DIR = path.join(process.cwd(), "data");
const STORE_FILE = path.join(DATA_DIR, "runtime-store.json");

const INITIAL_STORE: StoreData = {
  personas: {
    rohan: {
      id: "rohan",
      name: "Rohan Sharma",
      tag: "At-Risk • OS ATKT in 4 Days",
      semester: 5,
      university: "Mumbai University (MU)",
      branch: "Computer Engineering",
      atktSubjects: ["OS"],
      readingHoursThisWeek: 8.5,
      targetReadingHours: 16,
      studyStreakDays: 2,
      subjects: [
        {
          subjectCode: "OS",
          subjectName: "Operating Systems",
          overallPercent: 42,
          pagesRemaining: 18,
          examInDays: 4,
          examDate: "Dec 16, 2026",
          materials: {
            bhNotesPercent: 42,
            bhNotesPagesRemaining: 18,
            bhNotesTotalPages: 31,
            pyqsCompleted: 0,
            pyqsTotal: 3,
            vivaImpsCompleted: 1,
            vivaImpsTotal: 3,
            qbanksCompleted: 1,
            qbanksTotal: 4
          }
        },
        {
          subjectCode: "DBMS",
          subjectName: "Database Management Systems",
          overallPercent: 71,
          pagesRemaining: 9,
          examInDays: 9,
          examDate: "Dec 21, 2026",
          materials: {
            bhNotesPercent: 71,
            bhNotesPagesRemaining: 9,
            bhNotesTotalPages: 31,
            pyqsCompleted: 2,
            pyqsTotal: 3,
            vivaImpsCompleted: 2,
            vivaImpsTotal: 3,
            qbanksCompleted: 3,
            qbanksTotal: 4
          }
        },
        {
          subjectCode: "CN",
          subjectName: "Computer Networks",
          overallPercent: 58,
          pagesRemaining: 14,
          examInDays: 12,
          examDate: "Dec 24, 2026",
          materials: {
            bhNotesPercent: 58,
            bhNotesPagesRemaining: 14,
            bhNotesTotalPages: 33,
            pyqsCompleted: 1,
            pyqsTotal: 3,
            vivaImpsCompleted: 1,
            vivaImpsTotal: 3,
            qbanksCompleted: 2,
            qbanksTotal: 4
          }
        }
      ],
      moduleScores: [
        {
          id: "rohan-os-m3",
          subjectCode: "OS",
          subjectName: "Operating Systems",
          moduleNumber: 3,
          moduleName: "Module 3: Deadlocks",
          quizScorePercent: 28,
          labScorePercent: 32,
          combinedScorePercent: 30,
          status: "critical"
        },
        {
          id: "rohan-os-m4",
          subjectCode: "OS",
          subjectName: "Operating Systems",
          moduleNumber: 4,
          moduleName: "Module 4: Memory Management",
          quizScorePercent: 44,
          labScorePercent: 46,
          combinedScorePercent: 45,
          status: "weak"
        },
        {
          id: "rohan-cn-m3",
          subjectCode: "CN",
          subjectName: "Computer Networks",
          moduleNumber: 3,
          moduleName: "Module 3: Network Layer & Routing",
          quizScorePercent: 52,
          labScorePercent: 56,
          combinedScorePercent: 54,
          status: "weak"
        },
        {
          id: "rohan-dbms-m2",
          subjectCode: "DBMS",
          subjectName: "Database Management Systems",
          moduleNumber: 2,
          moduleName: "Module 2: Normalization & SQL",
          quizScorePercent: 76,
          labScorePercent: 80,
          combinedScorePercent: 78,
          status: "strong"
        }
      ],
      artifacts: [
        {
          id: "art-rohan-note-1",
          agent: "Notes",
          type: "Revision Note",
          subjectCode: "OS",
          title: "Banker's Algorithm & Deadlock Avoidance",
          createdAt: "2 days ago",
          summary: "Step-by-step Safety Algorithm, Need = Max - Allocation matrix, and Coffman's 4 deadlock conditions.",
          content:
            "1. Four Necessary Conditions (Coffman): Mutual Exclusion, Hold and Wait, No Preemption, Circular Wait.\n2. Banker's Algorithm Formulas:\n   • Need[i][j] = Max[i][j] - Allocation[i][j]\n   • Safety Check: Find process Pi with Finish[i] == false and Need[i] <= Work; then Work = Work + Allocation[i].\n3. Exam Tip (MU 8 Marks): Always show the Work vector update after every safe sequence step."
        },
        {
          id: "art-rohan-qbank-1",
          agent: "QBank",
          type: "QBank Pack",
          subjectCode: "OS",
          title: "Deadlocks High-Yield QBank (18 Repeated Questions)",
          createdAt: "3 days ago",
          summary: "Top MU repeated numericals on Resource Allocation Graphs, Banker's Algorithm, and Deadlock Recovery.",
          content:
            "Q1 [8M - May 2024]: Explain Banker's algorithm with a 5-process, 3-resource safe sequence numerical.\nQ2 [5M - Dec 2023]: Differentiate between Deadlock Prevention, Avoidance, and Detection.\nQ3 [5M - May 2023]: Draw Resource Allocation Graph (RAG) with single vs. multi-instance cycles."
        },
        {
          id: "art-rohan-tutor-1",
          agent: "Tutor",
          type: "Concept Doubt",
          subjectCode: "OS",
          title: "Prevention vs. Avoidance in Banker's Algorithm",
          createdAt: "Yesterday",
          summary: "Clarified why Prevention breaks one of the 4 Coffman conditions statically while Avoidance checks safe states dynamically.",
          content:
            "• Deadlock Prevention: Eliminates at least one of the 4 necessary conditions (e.g., spooling breaks Mutual Exclusion, ordering resources breaks Circular Wait).\n• Deadlock Avoidance: Allows all 4 conditions to exist, but inspects every resource request in advance using Banker's Algorithm so the system never enters an unsafe state."
        }
      ],
      studyPlan: [
        {
          id: "task-rohan-1",
          subjectCode: "OS",
          title: "Solve May 2024 MU OS PYQ Paper (Module 3 & 4 Questions)",
          scheduledFor: "Overdue",
          durationMinutes: 60,
          completed: false,
          source: "Seeded"
        },
        {
          id: "task-rohan-2",
          subjectCode: "OS",
          title: "Revise Page Replacement Algorithms (FIFO, LRU, Optimal)",
          scheduledFor: "Today",
          durationMinutes: 45,
          completed: false,
          source: "Seeded"
        },
        {
          id: "task-rohan-3",
          subjectCode: "DBMS",
          title: "Practice 3NF & BCNF Decomposition Numericals",
          scheduledFor: "This Week",
          durationMinutes: 50,
          completed: true,
          source: "Seeded"
        }
      ],
      quizzes: [
        {
          id: "q-os-1",
          subjectCode: "OS",
          moduleName: "Module 3: Deadlocks",
          question: "Which formula computes the remaining resource requirement in Banker's Algorithm?",
          options: [
            "Need = Allocation - Max",
            "Need = Max - Allocation",
            "Need = Available + Allocation",
            "Need = Max + Available"
          ],
          correctIndex: 1,
          explanation: "Need[i][j] = Max[i][j] - Allocation[i][j] represents how many more instances a process may request."
        },
        {
          id: "q-os-2",
          subjectCode: "OS",
          moduleName: "Module 3: Deadlocks",
          question: "Imposing a strict linear ordering on all resource types prevents which deadlock condition?",
          options: ["Mutual Exclusion", "Hold and Wait", "No Preemption", "Circular Wait"],
          correctIndex: 3,
          explanation: "Requiring processes to request resources in strictly increasing order makes a cycle impossible, breaking Circular Wait."
        },
        {
          id: "q-os-3",
          subjectCode: "OS",
          moduleName: "Module 3: Deadlocks",
          question: "In a Resource Allocation Graph where every resource has a single instance, a cycle is:",
          options: [
            "Neither necessary nor sufficient for deadlock",
            "Necessary but not sufficient",
            "Both necessary and sufficient for deadlock",
            "Always a safe state"
          ],
          correctIndex: 2,
          explanation: "For single-instance resource types, a cycle in the RAG guarantees a deadlock."
        }
      ]
    },

    ananya: {
      id: "ananya",
      name: "Ananya Desai",
      tag: "Exam-Week • Sem 6 Sprint",
      semester: 6,
      university: "Mumbai University (MU)",
      branch: "AI & Data Science",
      atktSubjects: [],
      readingHoursThisWeek: 13.5,
      targetReadingHours: 18,
      studyStreakDays: 6,
      subjects: [
        {
          subjectCode: "ML",
          subjectName: "Machine Learning",
          overallPercent: 84,
          pagesRemaining: 6,
          examInDays: 3,
          examDate: "Dec 15, 2026",
          materials: {
            bhNotesPercent: 84,
            bhNotesPagesRemaining: 6,
            bhNotesTotalPages: 34,
            pyqsCompleted: 2,
            pyqsTotal: 4,
            vivaImpsCompleted: 2,
            vivaImpsTotal: 3,
            qbanksCompleted: 3,
            qbanksTotal: 4
          }
        },
        {
          subjectCode: "CSS",
          subjectName: "Cryptography & System Security",
          overallPercent: 78,
          pagesRemaining: 7,
          examInDays: 7,
          examDate: "Dec 19, 2026",
          materials: {
            bhNotesPercent: 78,
            bhNotesPagesRemaining: 7,
            bhNotesTotalPages: 32,
            pyqsCompleted: 3,
            pyqsTotal: 4,
            vivaImpsCompleted: 3,
            vivaImpsTotal: 3,
            qbanksCompleted: 3,
            qbanksTotal: 4
          }
        }
      ],
      moduleScores: [
        {
          id: "ananya-ml-m4",
          subjectCode: "ML",
          subjectName: "Machine Learning",
          moduleNumber: 4,
          moduleName: "Module 4: Support Vector Machines & Kernels",
          quizScorePercent: 48,
          labScorePercent: 52,
          combinedScorePercent: 50,
          status: "weak"
        },
        {
          id: "ananya-ml-m5",
          subjectCode: "ML",
          subjectName: "Machine Learning",
          moduleNumber: 5,
          moduleName: "Module 5: Ensemble Methods & Boosting",
          quizScorePercent: 58,
          labScorePercent: 62,
          combinedScorePercent: 60,
          status: "weak"
        }
      ],
      artifacts: [
        {
          id: "art-ananya-note-1",
          agent: "Notes",
          type: "Revision Note",
          subjectCode: "ML",
          title: "SVM Margin Optimization & RBF Kernel Cheat Sheet",
          createdAt: "Yesterday",
          summary: "Hard vs. Soft margin hinge loss, Lagrange dual formulation, and RBF gamma intuition.",
          content:
            "• Margin width = 2 / ||w||. Maximizing margin equals minimizing (1/2)||w||^2 subject to yi(w·xi + b) >= 1.\n• Kernel Trick: K(x, z) = exp(-gamma * ||x - z||^2) maps inputs to infinite-dimensional space without explicit coordinates."
        },
        {
          id: "art-ananya-qbank-1",
          agent: "QBank",
          type: "PYQ Pack",
          subjectCode: "ML",
          title: "ML 2023–2025 Solved PYQ & Derivation Pack",
          createdAt: "3 days ago",
          summary: "Full derivations for Backpropagation, Decision Tree Information Gain, and PCA eigenvectors.",
          content:
            "1. Information Gain = Entropy(S) - Sum((|Sv|/|S|) * Entropy(Sv)).\n2. PCA Steps: Standardize data -> Covariance matrix -> Eigenvalues/Eigenvectors -> Project onto top k components."
        }
      ],
      studyPlan: [
        {
          id: "task-ananya-1",
          subjectCode: "ML",
          title: "Finish 12 remaining pages of SVM & Ensemble Course Notes",
          scheduledFor: "Today",
          durationMinutes: 60,
          completed: false,
          source: "Seeded"
        },
        {
          id: "task-ananya-2",
          subjectCode: "ML",
          title: "Attempt Dec 2024 ML PYQ Paper under 2-hour timer",
          scheduledFor: "Tomorrow",
          durationMinutes: 90,
          completed: false,
          source: "Seeded"
        }
      ],
      quizzes: [
        {
          id: "q-ml-1",
          subjectCode: "ML",
          moduleName: "Module 4: Support Vector Machines & Kernels",
          question: "In a linear Support Vector Machine, the geometric margin between two hyperplanes is:",
          options: ["||w|| / 2", "2 / ||w||", "1 / ||w||^2", "w · x + b"],
          correctIndex: 1,
          explanation: "The distance between w·x + b = +1 and w·x + b = -1 is 2 / ||w||."
        }
      ]
    },

    kabir: {
      id: "kabir",
      name: "Kabir Verma",
      tag: "2 ATKTs • Carry-Forward Check",
      semester: 5,
      university: "Mumbai University (MU)",
      branch: "Electronics & Telecommunication",
      atktSubjects: ["SS", "EM"],
      readingHoursThisWeek: 6.0,
      targetReadingHours: 15,
      studyStreakDays: 1,
      subjects: [
        {
          subjectCode: "SS",
          subjectName: "Signals & Systems",
          overallPercent: 35,
          pagesRemaining: 22,
          examInDays: 5,
          examDate: "Dec 17, 2026",
          materials: {
            bhNotesPercent: 35,
            bhNotesPagesRemaining: 22,
            bhNotesTotalPages: 34,
            pyqsCompleted: 0,
            pyqsTotal: 4,
            vivaImpsCompleted: 0,
            vivaImpsTotal: 3,
            qbanksCompleted: 1,
            qbanksTotal: 4
          }
        },
        {
          subjectCode: "EM",
          subjectName: "Electromagnetics",
          overallPercent: 48,
          pagesRemaining: 16,
          examInDays: 8,
          examDate: "Dec 20, 2026",
          materials: {
            bhNotesPercent: 48,
            bhNotesPagesRemaining: 16,
            bhNotesTotalPages: 31,
            pyqsCompleted: 1,
            pyqsTotal: 3,
            vivaImpsCompleted: 1,
            vivaImpsTotal: 3,
            qbanksCompleted: 1,
            qbanksTotal: 4
          }
        }
      ],
      moduleScores: [
        {
          id: "kabir-ss-m2",
          subjectCode: "SS",
          subjectName: "Signals & Systems",
          moduleNumber: 2,
          moduleName: "Module 2: Laplace & Z-Transform ROC",
          quizScorePercent: 26,
          labScorePercent: 30,
          combinedScorePercent: 28,
          status: "critical"
        },
        {
          id: "kabir-em-m3",
          subjectCode: "EM",
          subjectName: "Electromagnetics",
          moduleNumber: 3,
          moduleName: "Module 3: Maxwell's Equations & Waveguides",
          quizScorePercent: 41,
          labScorePercent: 45,
          combinedScorePercent: 43,
          status: "weak"
        }
      ],
      artifacts: [
        {
          id: "art-kabir-note-1",
          agent: "Notes",
          type: "Revision Note",
          subjectCode: "SS",
          title: "Laplace & Z-Transform Region of Convergence (ROC) Rules",
          createdAt: "3 days ago",
          summary: "Right-sided, left-sided, and two-sided pole-zero ROC stability conditions.",
          content:
            "• A causal LTI system is BIBO stable iff the ROC of H(s) includes the jw-axis (all poles in left-half s-plane).\n• In Z-domain, ROC must include the unit circle |z| = 1."
        }
      ],
      studyPlan: [
        {
          id: "task-kabir-1",
          subjectCode: "SS",
          title: "Complete Laplace Transform ROC numericals from QBank Pack",
          scheduledFor: "Overdue",
          durationMinutes: 60,
          completed: false,
          source: "Seeded"
        },
        {
          id: "task-kabir-2",
          subjectCode: "SS",
          title: "Read 11 pages of Fourier Series & Transform Course Notes",
          scheduledFor: "Today",
          durationMinutes: 50,
          completed: false,
          source: "Seeded"
        }
      ],
      quizzes: [
        {
          id: "q-ss-1",
          subjectCode: "SS",
          moduleName: "Module 2: Laplace & Z-Transform ROC",
          question: "A causal LTI discrete-time system is BIBO stable if and only if all poles of H(z) lie:",
          options: [
            "Outside the unit circle |z| > 1",
            "Inside the unit circle |z| < 1",
            "On the imaginary axis",
            "At infinity"
          ],
          correctIndex: 1,
          explanation: "For a causal system, the ROC extends outward from the outermost pole; it includes |z| = 1 iff all poles satisfy |z| < 1."
        }
      ]
    }
  }
};

let cachedStore: StoreData | null = null;

function cloneInitial(): StoreData {
  return JSON.parse(JSON.stringify(INITIAL_STORE)) as StoreData;
}

export function getStore(): StoreData {
  if (cachedStore) return cachedStore;
  try {
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, "utf-8");
      const parsed = JSON.parse(raw) as StoreData;
      if (parsed && parsed.personas && parsed.personas.rohan) {
        cachedStore = parsed;
        return cachedStore;
      }
    }
  } catch {
    // Fallback to clean seed
  }
  cachedStore = cloneInitial();
  saveStore(cachedStore);
  return cachedStore;
}

function saveStore(store: StoreData): void {
  cachedStore = store;
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(store, null, 2), "utf-8");
  } catch {
    // Keep in memory if read-only
  }
}

export function getPersona(studentId: string): StudentPersona {
  const store = getStore();
  const key = studentId.toLowerCase();
  return store.personas[key] ?? store.personas.rohan!;
}

export function addTasksToPlan(
  studentId: string,
  tasks: Array<{
    subjectCode: string;
    title: string;
    scheduledFor: "Today" | "Tomorrow" | "Day 3";
    durationMinutes: number;
  }>
): StudentPersona {
  const store = getStore();
  const persona = getPersona(studentId);
  const existingTitles = new Set(persona.studyPlan.map((t) => t.title.toLowerCase().trim()));
  const stamp = Date.now();

  const uniqueNew: StudyTask[] = tasks
    .filter((t) => !existingTitles.has(t.title.toLowerCase().trim()))
    .map((t, idx) => ({
      id: `ai-plan-${stamp}-${idx}`,
      subjectCode: t.subjectCode,
      title: t.title,
      scheduledFor: t.scheduledFor,
      durationMinutes: t.durationMinutes,
      completed: false,
      source: "AI Plan"
    }));

  if (uniqueNew.length > 0) {
    persona.studyPlan = [...uniqueNew, ...persona.studyPlan];
    store.personas[persona.id] = persona;
    saveStore(store);
  }
  return persona;
}

export function toggleTaskComplete(studentId: string, taskId: string): StudentPersona {
  const store = getStore();
  const persona = getPersona(studentId);
  persona.studyPlan = persona.studyPlan.map((t) =>
    t.id === taskId ? { ...t, completed: !t.completed } : t
  );
  store.personas[persona.id] = persona;
  saveStore(store);
  return persona;
}

export function updateModuleQuizScore(
  studentId: string,
  subjectCode: string,
  moduleName: string,
  scorePercent: number
): StudentPersona {
  const store = getStore();
  const persona = getPersona(studentId);
  persona.moduleScores = persona.moduleScores.map((m) => {
    if (
      m.subjectCode.toLowerCase() === subjectCode.toLowerCase() &&
      m.moduleName.toLowerCase().includes(moduleName.toLowerCase().slice(0, 10))
    ) {
      const clamped = Math.max(0, Math.min(100, Math.round(scorePercent)));
      return {
        ...m,
        quizScorePercent: clamped,
        combinedScorePercent: clamped,
        status: clamped < 50 ? "critical" : clamped < 65 ? "weak" : "strong"
      };
    }
    return m;
  });
  store.personas[persona.id] = persona;
  saveStore(store);
  return persona;
}

export function resetStore(): void {
  const fresh = cloneInitial();
  saveStore(fresh);
}