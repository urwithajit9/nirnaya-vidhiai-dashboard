import type { ChatQuestion, OfficialPolicy, ScheduleType } from "@/types/hs";
import { findHsCode } from "@/utils/text";

const MAX_QUESTIONS = 3;

export type PolicyFacts = Pick<OfficialPolicy, "hs_code" | "path" | "schedule_type" | "status" | "requirements">;

/** Questions that follow from the official schedule. Each is read on its own, so it must name the HS code. */
export function policyQuestions(policy: PolicyFacts): string[] {
  const flow = policy.schedule_type;
  const other = flow === "import" ? "export" : "import";
  const goods = `the ${flow} of HS code ${policy.hs_code}`;
  const restricted = policy.status === "restricted";
  const specific = policy.requirements
    // The question for restricted codes already asks about this one.
    .filter((name) => !restricted || !name.startsWith("Authorisation"))
    .map((name) => `What do the rules say about "${name}" for ${goods}?`);
  if (restricted) specific.unshift(`Which authorisation is needed for ${goods}, and who is exempt?`);
  if (policy.status === "prohibited") specific.unshift(`Are there any exceptions that allow ${goods}?`);
  // Two at most, so that the other direction is always offered.
  return [...specific.slice(0, 2), `What is the ${other} policy for HS code ${policy.hs_code}?`];
}

/** The AI's questions first, then those from the schedule, without repeats. */
export function nextQuestions(fromAi: string[] = [], policies: PolicyFacts[] = []): string[] {
  return [...new Set([...fromAi, ...policies.flatMap(policyQuestions)])].slice(0, MAX_QUESTIONS);
}

/** A suggested question keeps the settings of the answer it follows, unless it names one direction itself. */
export function toChatQuestion(text: string, flow: ScheduleType, useMyDocuments: boolean): ChatQuestion {
  const named = (["import", "export"] as const).filter((word) => new RegExp(`\\b${word}`, "i").test(text));
  return {
    text,
    schedule: !useMyDocuments && findHsCode(text) ? (named.length === 1 ? named[0] : flow) : null,
    useMyDocuments,
  };
}
