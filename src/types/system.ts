export interface SystemStatus {
  status: "ok" | "degraded";
  database: "ok" | "unavailable";
  documents?: number;
  passages?: number;
  latest_document_date?: string | null;
  hs_codes?: number;
  hs_data_last_updated?: string | null;
}

export interface Source {
  id: string;
  content: string;
  doc_level: string;
  metadata: {
    title?: string;
    number?: string;
    date?: string;
    file?: string;
    page?: number;
    url?: string;
  } | null;
  distance: number;
}

export interface AskRequest {
  query: string;
  use_my_documents: boolean;
}

export interface AskResponse {
  answer: string;
  sources: Source[];
  /** Written by the AI. Missing in answers saved before this was added. */
  next_questions?: string[];
}
