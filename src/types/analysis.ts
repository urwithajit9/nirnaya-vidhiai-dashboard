export type Verdict = "CLEAR" | "HOLD" | "REJECT";
export type PrivacyMode = "public" | "private_keep" | "private_discard";
export type ChecklistStatus = "pass" | "fail" | "pending";

export interface ChecklistItem {
  item: string;
  status: ChecklistStatus;
}

export interface Citation {
  circular_id: string;
  title: string;
  snippet: string;
  pdf_url: string;
}

export interface SourceChunk {
  document_id: string;
  chunk_text: string;
  similarity: number;
}

export interface AnalysisRequest {
  product_name: string;
  description: string;
  hs_code?: string;
  country_of_origin: string;
  pdf_context_ids?: string[];
  privacy_mode: PrivacyMode;
}

export interface AnalysisResponse {
  analysis_id: string;
  verdict: Verdict;
  confidence_score: number;
  risk_score: number;
  checklist: ChecklistItem[];
  citations: Citation[];
  source_chunks: SourceChunk[];
}

export interface HistoryItem {
  analysis_id: string;
  product_name: string;
  verdict: Verdict;
  created_at: string;
}
