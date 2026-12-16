"use client";

export interface CloudItem {
  key: string;
  label: string;
  /** What a screen reader says for it, since its size says how often. */
  spoken: string;
  count: number;
}

export interface CloudOptions {
  title: string;
  /** Most kept first. */
  items: CloudItem[];
  /** The item picked, by key; null for none. */
  picked: string | null;
  onPick: (key: string | null) => void;
  /** A chip that clears the pick, when the cloud has one. */
  everyone?: string;
  /** Extra classes for an item's label, such as the face quotes are set in. */
  itemClass?: string;
}

// Size is the one channel here, and it means how often: the item kept most is
// the largest, and the steps are even fractions of that.
const SIZES = ["text-xs", "text-sm", "text-base", "text-lg"];

function sizeOf(count: number, most: number): string {
  const step = Math.ceil((count / most) * SIZES.length) - 1;

  return SIZES[Math.max(0, step)];
}

const CHIP = "rounded-full border px-2.5 py-0.5 text-left leading-snug transition";

/** Things someone keeps coming back to, as chips sized by how often; one can be picked. */
export default function Cloud(options: CloudOptions) {
  const most = options.items[0]?.count ?? 1;

  return (
    <section aria-label={options.title} className="flex min-w-0 flex-col gap-2">
      <h3 className="text-xs font-medium uppercase tracking-wide text-muted">{options.title}</h3>
      <div className="flex flex-wrap items-baseline gap-1.5">
        {options.everyone === undefined ? null : (
          <button
            aria-pressed={options.picked === null}
            className={`${CHIP} text-xs ${options.picked === null ? "border-brand text-brand-strong" : "border-border text-muted hover:text-foreground"}`}
            onClick={() => options.onPick(null)}
            type="button"
          >
            {options.everyone}
          </button>
        )}
        {options.items.map((item) => {
          const picked = options.picked === item.key;

          return (
            <button
              aria-label={item.spoken}
              aria-pressed={picked}
              className={`${CHIP} ${sizeOf(item.count, most)} ${options.itemClass ?? ""} ${picked ? "border-brand bg-surface-muted text-brand-strong" : "border-border hover:border-brand"}`}
              key={item.key}
              onClick={() => options.onPick(picked ? null : item.key)}
              title={item.spoken}
              type="button"
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </section>
  );
}
