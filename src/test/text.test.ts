import { describe, expect, it } from "vitest";
import { findHsCode, markCitations, shortTitle } from "@/utils/text";

describe("findHsCode", () => {
  it("reads the common formats", () => {
    for (const text of ["71069221", "code 7106.92.21?", "7106 92 21"]) expect(findHsCode(text)).toBe("71069221");
  });
  it("ignores years, headings and longer numbers", () => {
    for (const text of ["since 2024", "8504 and 8504.40", "call 9876543210"]) expect(findHsCode(text)).toBeNull();
  });
});

describe("markCitations", () => {
  it("marks only numbers that have a source", () => {
    expect(markCitations("Restricted [1][2, 3].", 3)).toBe("Restricted  `cite:1` `cite:2` `cite:3`.");
    expect(markCitations("See [4] and [0].", 3)).toBe("See [4] and [0].");
  });
});

it("shortens document titles", () => {
  const source = { id: "1", content: "", doc_level: "p2", distance: 0, metadata: { title: "DGFT Policy Circular No. 02/2026-27: Silver" } };
  expect(shortTitle(source)).toBe("Policy Circular No. 02/2026-27");
});
