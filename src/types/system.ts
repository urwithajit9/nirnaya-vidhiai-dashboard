export interface SystemStatus {
  circulars_last_updated: string;
  hs_data_last_updated: string;
  vector_index_size: number;
  modal_workers_online: boolean;
}

export type ContextFilter = "global" | "user" | "all";

export interface AskRequest {
  query: string;
  top_k: number;
  context_filter: ContextFilter;
  hs_code?: string;
}

export interface AskResponse {
  answer: string;
  citations: Array<{
    circular_id: string;
    title: string;
    snippet: string;
    pdf_url: string;
  }>;
  chunks: Array<{
    document_id: string;
    chunk_text: string;
    similarity: number;
  }>;
}
