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
  /** Only in search results. */
  policy_conditions?: string | null;
}

export interface HSSearchResponse {
  results: HSCode[];
  ai_summary: string | null;
}

export interface HSAnalyzeResponse {
  hs_code: string;
  ai_explanation: string;
  sources: Source[];
  next_questions?: string[];
}

/** What the official schedule says about one code. The AI has no part in it. */
export interface OfficialPolicy {
  hs_code: string;
  path: string;
  schedule_type: ScheduleType;
  policy: string | null;
  policy_conditions: string | null;
  notification: string | null;
  notification_date: string | null;
  status: "free" | "conditions" | "restricted" | "prohibited" | "unknown";
  message: string;
  requirements: string[];
}

export interface HSAskResponse {
  answer: string;
  sources: Source[];
  /** One entry for each eight-digit code in the question. Missing in answers saved before 30 December 2026. */
  policies?: OfficialPolicy[];
  next_questions?: string[];
}

export interface ChatQuestion {
  text: string;
  /** Set when the question has an HS code. It then goes to the service that also reads the official schedule. */
  schedule: ScheduleType | null;
  useMyDocuments: boolean;
}

export interface HSChapterResponse {
  chapter: number;
  overview: string | null;
  codes: HSCode[];
}
