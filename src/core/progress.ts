import type { ID, ItemProgress, ProgressStatus } from "@/types";

export function blankProgress(userId: ID, itemId: ID, now = new Date().toISOString()): ItemProgress {
  return { userId, itemId, status: "todo", bookmarked: false, updatedAt: now };
}

/** Changes the status; "solved" records when. Same status = no change. */
export function applyStatus(p: ItemProgress, status: ProgressStatus, now: string): ItemProgress {
  if (status === p.status) return p;
  return { ...p, status, solvedAt: status === "solved" ? now : undefined, updatedAt: now };
}
