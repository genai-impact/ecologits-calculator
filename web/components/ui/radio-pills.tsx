"use client";

type RadioPillsProps<T extends string> = {
  name: string;
  legend: string;
  options: Array<{ value: T; label: string }>;
  value: T;
  onChange: (value: T) => void;
  className?: string;
};

export function RadioPills<T extends string>({
  name,
  legend,
  options,
  value,
  onChange,
  className,
}: RadioPillsProps<T>) {
  return (
    <fieldset className={className ?? "grid gap-2"}>
      <legend className="mb-2 text-sm font-medium text-forest">{legend}</legend>
      <div className="flex flex-wrap items-start gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className={`cursor-pointer rounded-full border px-3 py-1.5 text-sm font-medium transition-colors ${
              option.value === value
                ? "border-brand bg-brand text-white"
                : "border-border text-muted-foreground hover:text-forest"
            }`}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
