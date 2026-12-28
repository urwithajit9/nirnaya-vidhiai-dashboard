import type { Source } from "./system";

export type ScheduleType = "import" | "export";

export interface HSPrediction {
  hs_code: string;
  description: string;
  /** Wording of the parent headings followed by the description. */
  path: string;
  chapter: number;
  policy: string | null;
  policy_conditions: string | null;
  /** Similarity ranking score. It is not a probability. */
  score: number;
}

export interface HSPredictResponse {
  predictions: HSPrediction[];
  /** The AI's reasoning for the first prediction. */
  explanation: string | null;
}

export interface HSCode {
  hs_code: string;
  description: string;
  policy: string | null;
}

export interface HSSearchResponse {
  results: HSCode[];
  ai_summary: string | null;
}

export interface HSAnalyzeResponse {
  hs_code: string;
  ai_explanation: string;
  sources: Source[];
}

export interface HSAskResponse {
  answer: string;
  sources: Source[];
}

export interface HSChapterResponse {
  chapter: number;
  overview: string | null;
  codes: HSCode[];
}
