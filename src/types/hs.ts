export interface HSDuties {
  bcd: number;
  igst: number;
  sws: number;
}

export type PolicyStatus = "free" | "restricted" | "prohibited";

export interface HSPrediction {
  hs_code: string;
  description: string;
  confidence: number;
  duties: HSDuties;
  policy_status: PolicyStatus;
  explainability?: string[]; // Optional bullet points explaining the classification
}

export interface HSPredictRequest {
  description: string;
  schedule_type: "import" | "export";
  country?: string;
}

export interface HSPredictResponse {
  predictions: HSPrediction[];
  last_updated: string;
}

export interface HSSearchRequest {
  query: string;
  schedule_type: "import" | "export";
  country?: string;
}

export interface HSSearchResult {
  hs_code: string;
  description: string;
}

export interface HSSearchResponse {
  results: HSSearchResult[];
  ai_summary?: string;
}

export interface HSAnalyzeRequest {
  hs_code: string;
}

export interface HSAnalyzeResponse {
  ai_analysis: string;
  hs_code: string;
}

export interface HSAskSource {
  id: string;
  content: string;
  doc_level: string;
  metadata: any | null;
  distance: number;
}

export interface HSAskRequest {
  question: string;
}

export interface HSAskResponse {
  answer: string;
  sources: HSAskSource[];
}

export interface HSChapterCode {
  hs_code: string;
  description: string;
}

export interface HSChapterResponse {
  overview: string;
  codes: HSChapterCode[];
  chapter_number: number;
}
