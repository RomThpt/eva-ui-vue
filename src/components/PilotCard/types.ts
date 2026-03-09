export interface PilotCardField {
  label: string;
  value: string;
  status?: "ok" | "warning" | "critical" | "unknown";
}
