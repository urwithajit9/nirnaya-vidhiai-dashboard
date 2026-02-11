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
}

export interface HSPredictRequest {
  description: string;
  country: string;
}

export interface HSPredictResponse {
  predictions: HSPrediction[];
  last_updated: string;
}
