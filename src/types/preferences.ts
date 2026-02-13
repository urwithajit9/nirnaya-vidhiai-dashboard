export interface UserPreferences {
  theme: "dark" | "light";
  notifications_enabled: boolean;
  language: string;
  system_alerts: boolean;
  response_length: "short" | "medium" | "detailed";
  tone: "formal" | "analytical" | "concise";
}
