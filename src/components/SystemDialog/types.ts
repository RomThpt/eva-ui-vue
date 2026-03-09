export interface SystemDialogProps {
  open: boolean;
  title?: string;
  severity?: "normal" | "warning" | "critical";
  acceptText?: string;
  declineText?: string;
  showAcceptButton?: boolean;
  showDeclineButton?: boolean;
  showHazardStripes?: boolean;
  class?: string;
}
