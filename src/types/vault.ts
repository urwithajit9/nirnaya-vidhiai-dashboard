export type UploadMode = "private_keep" | "private_discard" | "public";
export type IngestionStatus = "queued" | "processing" | "embedding" | "completed" | "failed";

export interface UploadResponse {
  document_id: string;
  task_id: string;
}

export interface IngestionStatusResponse {
  status: IngestionStatus;
  progress_percent: number;
}

export interface VaultDocument {
  document_id: string;
  filename: string;
  upload_mode: UploadMode;
  status: IngestionStatus;
  uploaded_at: string;
  page_count?: number;
}
