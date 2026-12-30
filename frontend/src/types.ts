export type VoteMode = "SINGLE" | "MULTIPLE" | "RANKED";
export type Visibility = "PUBLIC" | "UNLISTED";

export interface User {
  id: number;
  name: string;
  email: string;
}

export interface ListSummary {
  id: number;
  code: string;
  title: string;
  description: string | null;
  category: string;
  voteMode: VoteMode;
  maxChoices: number;
  visibility: Visibility;
  hideResultsUntilVoted: boolean;
  allowOptionAdd: boolean;
  isClosed: boolean;
  expiresAt: string | null;
  createdAt: string;
  owner: { id: number; name: string };
  itemCount: number;
  totalVotes: number;
  uniqueVoters: number;
  topItem: { name: string; score: number } | null;
}

export interface RankedItem {
  id: number;
  name: string;
  votes: number;
  points: number;
  percentage: number;
  addedById: number | null;
}

export interface ListDetail {
  id: number;
  code: string;
  title: string;
  description: string | null;
  category: string;
  voteMode: VoteMode;
  maxChoices: number;
  visibility: Visibility;
  hideResultsUntilVoted: boolean;
  allowOptionAdd: boolean;
  isClosed: boolean;
  expiresAt: string | null;
  createdAt: string;
  owner: { id: number; name: string };
  items: RankedItem[];
  totalVotes: number;
  totalPoints: number;
  uniqueVoters: number;
  myVotes: number[];
  myRanks: number[];
}

export const CATEGORIES = [
  "General",
  "Tech",
  "Movies",
  "Music",
  "Food",
  "Sports",
  "Books",
  "Design",
  "Other",
] as const;

export function formatTimeRemaining(expiresAt: string | null): string | null {
  if (!expiresAt) return null;
  const diff = new Date(expiresAt).getTime() - Date.now();
  if (diff <= 0) return "Ended";
  const mins = Math.floor(diff / 60000);
  if (mins < 60) return `Ends in ${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `Ends in ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `Ends in ${days}d`;
}

export function voteModeLabel(mode: VoteMode, maxChoices: number): string {
  if (mode === "SINGLE") return "Single choice";
  if (mode === "RANKED") return "Ranked choice";
  return `Up to ${maxChoices} choices`;
}
