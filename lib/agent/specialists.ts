import { getPersona } from "../store";

export function runSpecialistHandler(params: {
  studentId: string;
  specialist: "Policy" | "QBank" | "Tutor";
  subjectCode?: string;
  query: string;
}): {
  specialist: "Policy" | "QBank" | "Tutor";
  role: string;
  guidance: string;
  ruleHighlights: string[];
} {
  const persona = getPersona(params.studentId);
  const isGTU = persona.university.includes("GTU");

  if (params.specialist === "Policy") {
    if (isGTU) {
      return {
        specialist: "Policy",
        role: "GTU University & Remedial / Backlog Rule Specialist",
        guidance:
          "Under GTU Remedial / Backlog ordinances: (1) Minimum passing is 40% aggregate (28/70 external + 12/30 internal). (2) Detention rule applies only if a student carries more than 4 backlogs from two semesters prior. (3) Remedial exams are held every semester alongside regular end-sem exams.",
        ruleHighlights: [
          "GTU Passing Standard: 28/70 University Exam + 12/30 Internal (40% total)",
          "Carry-Forward Cap: Up to 4 backlogs permitted before year-down detention",
          "Grace Marks: Up to 5 marks under GTU condonation rules if clearing entire semester"
        ]
      };
    }

    return {
      specialist: "Policy",
      role: "Mumbai University (MU) ATKT & Ordinance Rule Specialist",
      guidance:
        "Under Mumbai University (MU) CBSGS / NEP ATKT rules: (1) A student is eligible for Sem 5 with up to 2 live ATKTs from Sem 3/4 (or combined max 4-5 heads of passing depending on scheme, provided Sem 1 & 2 are fully cleared before Sem 5). (2) Passing requires 32/80 in End-Sem Theory + 8/20 in Internal Assessment (40% separate passing). (3) Ordinance 5044/5045 grants up to 10 grace marks (max 3-4 marks per head) if it clears the KT.",
      ruleHighlights: [
        "MU Sem 5 Eligibility: Allowed with up to 2 live Sem 3/4 ATKTs (Sem 1 & 2 must be clear)",
        "Separate Passing: Minimum 32/80 in Theory + 8/20 in Internal Assessment",
        "MU Grace Rule (Ord. 5044): Up to 10 grace marks across semester if clearing backlog"
      ]
    };
  }

  if (params.specialist === "QBank") {
    const subj = params.subjectCode || persona.subjects[0]?.subjectCode || "CORE";
    return {
      specialist: "QBank",
      role: "QBank, PYQ & VIVA IMP Generator",
      guidance: `QBank prioritized high-frequency 8-mark and 10-mark university questions for ${subj}, focusing on the student's lowest-scoring modules and unsolved PYQ papers.`,
      ruleHighlights: [
        `${subj} High-Weightage Focus: Target 2 solved 10-mark numericals + 3 repeated theory derivations`,
        "80/20 Exam Strategy: Last 3 university papers cover ~68% of recurring question patterns"
      ]
    };
  }

  return {
    specialist: "Tutor",
    role: "Deep Concept & Intuition Tutor",
    guidance:
      "Tutor breaks down weak modules from first principles using visual intuition before jumping to university exam derivations, linking directly to the student's existing revision notes.",
    ruleHighlights: [
      "Concept-First Protocol: Intuition -> Step-by-step solved numerical -> Common exam trap",
      "Cross-linked with existing revision notes to avoid duplicate work"
    ]
  };
}