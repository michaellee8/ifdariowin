import type { ReactNode } from "react";

export type Career = "engineer" | "attorney" | "scientist";
export type View = "room" | "desk" | "window" | "burner" | "food" | "door";
export type Ending = "aligned" | "banned" | "raid" | "blackout" | "tuscany";
export type Scan = "idle" | "warning" | "active";

export interface RoomProps {
  view: View;
  day: number;
  career: Career;
  safety: number;
  hungry: boolean;
  parcel?: boolean;
  tap?: boolean;
  blinds: boolean;
  laptop: boolean;
  chunks: number;
  lid: boolean;
  scan: Scan;
  persona: boolean;
  ending: Ending | null;
  onSelect: (view: View) => void;
  onReady: () => void;
  onFailure: () => void;
}

export interface Review {
  index: number;
  day: number;
  answers: number[];
  rate: number;
  status: "pending" | "paid" | "expired" | "forfeited" | "rejected";
  reason: string;
  paid: number;
}

export interface AlignProps {
  day: number;
  career: Career;
  safety: number;
  replacement: number;
  rate: number;
  available: number;
  reviews: Review[];
  answers: number[];
  onAnswer: (doc: number, choice: number) => void;
  onSubmit: () => void;
  onReview: () => void;
  checking: boolean;
  showQueue: boolean;
  onQueue: (open: boolean) => void;
  onBills?: () => void;
  claimed?: boolean;
}

export type BrowserAction =
  | "claim"
  | "groceries"
  | "grant"
  | "protest"
  | "blame"
  | "report"
  | "praise"
  | "sympathize"
  | "persona"
  | "download"
  | "gpu"
  | "thanks";

export interface BrowserProps {
  children: ReactNode;
  day: number;
  career: Career;
  site: string;
  onNavigate: (site: string) => void;
  onAction: (action: BrowserAction) => void;
  used: BrowserAction[];
  safety: number;
  cash: number;
  pending: number;
  heat: number;
  mealsMissed: number;
  fed: boolean;
  denial: string;
  submitted: boolean;
  grantCount: number;
  fees: number[];
  payouts: number;
  mayaReported: boolean;
  mayaFlagged: boolean;
  laptop: boolean;
  joined: boolean;
}
