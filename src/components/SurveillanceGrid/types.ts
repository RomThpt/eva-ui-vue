export interface SurveillanceFeed {
  id: string;
  label: string;
  subLabel?: string;
  status?: "active" | "signal-lost" | "warning" | "offline";
  imageUrl?: string;
}
