import { monthLabel, monthOf, weekdayIn } from "./calendar";

const MONTH_CHARS = 7;
const DAY_OF_MONTH = -2;

/**
 * A row that is a card on a phone and a plain line where the list is a column.
 * The open one is marked by `aria-current`.
 */
export const DAY_CARD =
  "block w-full rounded-lg px-2 py-2 text-left hover:bg-surface-muted aria-[current]:bg-surface-muted " +
  "max-md:flex max-md:items-center max-md:gap-3 max-md:rounded-2xl max-md:border max-md:border-border max-md:bg-surface-muted max-md:p-3 " +
  "max-md:active:bg-brand/10 max-md:aria-[current]:border-brand max-md:aria-[current]:bg-brand/15";

/** Beside the day on a card: what the row is about, behind a rule. */
export const DAY_CARD_BODY =
  "block min-w-0 max-md:flex max-md:flex-1 max-md:flex-col max-md:justify-center max-md:self-stretch max-md:border-l max-md:border-border max-md:pl-3";

/** One line in a column, up to two on a card. */
export const DAY_CARD_TITLE =
  "block min-w-0 truncate text-sm max-md:line-clamp-2 max-md:text-base max-md:leading-snug max-md:font-medium max-md:whitespace-normal";

export interface DayLeadOptions {
  /** YYYY-MM-DD. */
  date: string;
  locale: string;
}

/** The day a card leads with. Phones only: a column says the date in words. */
export function DayLead(options: DayLeadOptions) {
  return (
    <time className="w-10 shrink-0 text-center md:hidden" dateTime={options.date}>
      <span className="block text-2xl leading-tight font-semibold">
        {options.date.slice(DAY_OF_MONTH).replace(/^0/u, "")}
      </span>{" "}
      <span className="block text-xs text-muted">{weekdayIn(options.date, options.locale)}</span>
    </time>
  );
}

interface MonthGroup<T> {
  month: string;
  items: T[];
}

// Runs of the same month, in the order given: sorting is the caller's.
function byMonth<T>(items: T[], dateOf: (item: T) => string): MonthGroup<T>[] {
  const ret: MonthGroup<T>[] = [];

  for (const item of items) {
    const month = dateOf(item).slice(0, MONTH_CHARS);
    const last = ret.at(-1);

    if (last?.month === month) {
      last.items.push(item);
    } else {
      ret.push({ month, items: [item] });
    }
  }

  return ret;
}

export interface DayCardsOptions<T extends { id: string }> {
  /** Latest first, so each month is one run: the month is its section's key. */
  items: T[];
  /** The day an item belongs to, YYYY-MM-DD. */
  dateOf: (item: T) => string;
  /** The reader's day: months of its year are named without one. */
  today: string;
  locale: string;
  className: string;
  children: (item: T) => React.ReactNode;
}

/** A list by day, under a heading per month on a phone and unbroken in a column. */
export default function DayCards<T extends { id: string }>(options: DayCardsOptions<T>) {
  const thisYear = monthOf(options.today).year;

  return (
    <div className={options.className}>
      {byMonth(options.items, options.dateOf).map((group) => {
        const month = monthOf(`${group.month}-01`);

        return (
          <section key={group.month}>
            <h3 className="px-1 pt-4 pb-2 text-sm font-semibold text-brand-strong first-letter:uppercase md:hidden">
              {monthLabel(month, options.locale, month.year !== thisYear)}
            </h3>
            <ul className="max-md:flex max-md:flex-col max-md:gap-2">
              {group.items.map((item) => (
                <li key={item.id}>{options.children(item)}</li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
