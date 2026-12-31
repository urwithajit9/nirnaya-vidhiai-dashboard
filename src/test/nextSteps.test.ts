import { describe, expect, it } from "vitest";
import { nextQuestions, policyQuestions, toChatQuestion, type PolicyFacts } from "@/utils/nextSteps";

const silver: PolicyFacts = { hs_code: "71069221", path: "Silver", schedule_type: "import", status: "restricted", requirements: ["Authorisation, licence or permission", "Minimum price"] };

describe("next questions", () => {
  it("name the HS code, because each question is answered on its own", () => {
    for (const text of policyQuestions(silver)) expect(text).toContain("71069221");
  });
  it("fit the policy, and always offer the other direction", () => {
    const [first, second, last] = policyQuestions(silver);
    expect(first).toContain("authorisation");
    expect(second).toContain("Minimum price");
    expect(last).toContain("export policy");
    expect(policyQuestions({ ...silver, status: "prohibited" })[0]).toContain("exceptions");
    expect(policyQuestions({ ...silver, status: "free", requirements: [] })).toEqual([last]);
  });
  it("put the AI's first, without repeats, and stop at three", () => {
    expect(nextQuestions(["A?", "A?", "B?"], [silver]).slice(0, 2)).toEqual(["A?", "B?"]);
    expect(nextQuestions(["A?", "B?", "C?", "D?"], [silver])).toEqual(["A?", "B?", "C?"]);
    expect(nextQuestions()).toEqual([]);
  });
});

it("chooses the schedule from the question, then from the answer before it", () => {
  const schedule = (text: string, docs = false) => toChatQuestion(text, "export", docs).schedule;
  expect(schedule("What is the import policy for 71069221?")).toBe("import");
  expect(schedule("Which documents does 71069221 need?")).toBe("export");
  expect(schedule("Compare import and export of 71069221")).toBe("export");
  expect(schedule("What is an IEC?")).toBeNull();
  expect(schedule("What is the import policy for 71069221?", true)).toBeNull();
});
