import type { HSAskResponse, HSPrediction, HSPredictResponse, OfficialPolicy } from "@/types/hs";
import type { AskResponse, Source } from "@/types/system";

export interface ComplianceReport extends OfficialPolicy {
  code_reason: string | null;
  alternatives: HSPrediction[];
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
    | { kind: "chat"; result: AskResponse }
    | { kind: "hs_ask"; result: HSAskResponse }
    | { kind: "hs_predict"; result: HSPredictResponse }
    | { kind: "compliance"; result: ComplianceReport }
  );

export interface UserDocument {
  id: string;
  filename: string;
  page_count: number;
  created_at: string;
}
