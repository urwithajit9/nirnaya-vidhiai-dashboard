import type { HSPrediction, HSPredictResponse, ScheduleType } from "@/types/hs";
import type { AskResponse, Source } from "@/types/system";

export interface ComplianceReport {
  hs_code: string;
  path: string;
  schedule_type: ScheduleType;
  code_reason: string | null;
  alternatives: HSPrediction[];
  policy: string | null;
  policy_conditions: string | null;
  notification: string | null;
  notification_date: string | null;
  status: "free" | "conditions" | "restricted" | "prohibited" | "unknown";
  message: string;
  requirements: string[];
  not_checked: string[];
  summary: string | null;
  sources: Source[];
}

export interface HistoryEntry {
  id: string;
  kind: "chat" | "hs_ask" | "hs_predict" | "compliance";
  title: string;
  created_at: string;
}

export type HistoryDetail = HistoryEntry &
  (
    | { kind: "chat" | "hs_ask"; result: AskResponse }
    | { kind: "hs_predict"; result: HSPredictResponse }
    | { kind: "compliance"; result: ComplianceReport }
  );

export interface UserDocument {
  id: string;
  filename: string;
  page_count: number;
  created_at: string;
}
