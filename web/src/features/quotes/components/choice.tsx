"use client";

export interface ChoiceOptions<Value extends string> {
  label: string;
  value: Value;
  options: { value: Value; label: string }[];
  onChange: (value: Value) => void;
}

/** A row of mutually exclusive buttons: one of a few ways to see the same list. */
export default function Choice<Value extends string>(params: ChoiceOptions<Value>) {
  return (
    <fieldset className="flex items-center gap-1">
      <legend className="float-left mr-1 text-xs text-muted">{params.label}</legend>
      {params.options.map((option) => (
        <button
          aria-pressed={params.value === option.value}
          className={`rounded px-2 py-1 text-xs ${
            params.value === option.value
              ? "bg-surface-muted font-medium text-foreground"
              : "text-muted hover:text-foreground"
          }`}
          key={option.value}
          onClick={() => params.onChange(option.value)}
          type="button"
        >
          {option.label}
        </button>
      ))}
    </fieldset>
  );
}
