import type { SaveRecord } from "./types";

export type SaveDecision = "create" | "reactivate" | "noop";
export type UnsaveDecision = "softDelete" | "noop";

/** Given the existing (user, post) save row — or null — decide what saving should do. */
export function decideSave(existing: SaveRecord | null): SaveDecision {
  if (existing === null) return "create";
  if (existing.deletedAt !== null) return "reactivate";
  return "noop"; // already actively saved → idempotent
}

/** Un-saving never deletes rows; it soft-deletes an active save, otherwise no-op. */
export function decideUnsave(existing: SaveRecord | null): UnsaveDecision {
  if (existing !== null && existing.deletedAt === null) return "softDelete";
  return "noop";
}

/** Count only active saves. */
export function countActiveSaves(records: SaveRecord[]): number {
  return records.filter((r) => r.deletedAt === null).length;
}
