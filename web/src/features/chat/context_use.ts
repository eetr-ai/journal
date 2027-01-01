/**
 * How much of what the journal can hold in mind this conversation takes up.
 * Both in tokens; past `max` the older part is summarized.
 */
export interface ContextUse {
  used: number;
  max: number;
}

const WHOLE = 100;

/** Null for anything that is not two sizes a share can be taken of. */
export function contextUseFrom(body: unknown): ContextUse | null {
  const { used, max } = (body ?? {}) as { used?: unknown; max?: unknown };

  if (!Number.isFinite(used) || !Number.isFinite(max)) {
    return null;
  }

  return (used as number) >= 0 && (max as number) > 0
    ? { used: used as number, max: max as number }
    : null;
}

/** 0 to 100, whole. Anything at all is at least 1, and past full is full. */
export function percentUsed(use: ContextUse): number {
  const share = Math.round((use.used / use.max) * WHOLE);

  return Math.min(WHOLE, use.used > 0 ? Math.max(1, share) : 0);
}
