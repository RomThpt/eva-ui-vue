export type MagiStatus = "idle" | "computing" | "accepted" | "rejected";

export interface MagiVote {
  name: string;
  status: MagiStatus;
}
