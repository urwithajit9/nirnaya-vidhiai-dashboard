import type { Source } from "@/types/system";

/** The first eight-digit HS code in the text, as plain digits. Shorter numbers are often years, so they do not count. */
export function findHsCode(text: string): string | null {
  const match = /(?<![\d.])(\d{4})[. ]?(\d{2})[. ]?(\d{2})(?!\d)/.exec(text);
  return match && match.slice(1).join("");
}

/** Turns [2] and [1, 3] into `cite:2` code marks, which AiText shows as buttons. Numbers without a source stay as text. */
export function markCitations(text: string, sourceCount: number): string {
  return text.replace(/\[(\d{1,2}(?:\s*,\s*\d{1,2})*)\]/g, (whole, list: string) => {
    const numbers = list.split(",").map(Number);
    return numbers.every((n) => n >= 1 && n <= sourceCount) ? numbers.map((n) => ` \`cite:${n}\``).join("") : whole;
  });
}

/** "DGFT Policy Circular No. 02/2026-27: Clarification on ..." becomes "Policy Circular No. 02/2026-27". */
export function shortTitle(source: Source): string {
  return (source.metadata?.title ?? "Untitled document").replace(/^DGFT /, "").split(": ")[0];
}

/** 71069221 becomes 7106.92.21. */
export function formatHsCode(code: string): string {
  return code.replace(/^(\d{4})(\d{2})(\d{2})?$/, (_, a, b, c) => [a, b, c].filter(Boolean).join("."));
}
