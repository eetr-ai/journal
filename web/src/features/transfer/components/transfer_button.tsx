export interface TransferButtonOptions {
  children: React.ReactNode;
  icon?: React.ReactNode;
  disabled?: boolean;
  onClick: () => void;
}

/** A button that never submits the form it stands in. */
export default function TransferButton(options: TransferButtonOptions) {
  return (
    <button
      className="flex items-center gap-2 rounded-lg border border-border px-3 py-1.5 text-sm font-medium transition hover:bg-surface-muted disabled:opacity-50"
      disabled={options.disabled}
      onClick={options.onClick}
      type="button"
    >
      {options.icon}
      {options.children}
    </button>
  );
}
