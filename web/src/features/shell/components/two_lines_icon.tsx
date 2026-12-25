export interface TwoLinesIconOptions {
  size: number;
}

/** A menu in two strokes, drawn to sit among the 256-unit icons beside it. */
export default function TwoLinesIcon(options: TwoLinesIconOptions) {
  return (
    <svg
      aria-hidden
      fill="none"
      height={options.size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeWidth={18}
      viewBox="0 0 256 256"
      width={options.size}
    >
      <path d="M40 96h176M40 160h112" />
    </svg>
  );
}
