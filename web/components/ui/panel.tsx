import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

/** White chart-card: header row, body, and an optional source footer. */
export function Panel({
  title,
  actions,
  footer,
  children,
  className,
  labelledBy,
}: {
  title?: ReactNode;
  actions?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  className?: string;
  labelledBy?: string;
}) {
  return (
    <section
      aria-labelledby={labelledBy}
      className={cn(
        "flex min-w-0 flex-col rounded-xl border border-line bg-surface",
        className,
      )}
    >
      {(title || actions) && (
        <div className="flex min-h-14 flex-wrap items-center gap-x-4 gap-y-2 border-b border-line px-4 py-2.5 sm:px-5">
          {title && (
            <h2
              id={labelledBy}
              className="text-[0.9375rem] font-bold text-ink"
            >
              {title}
            </h2>
          )}
          {actions && <div className="ml-auto min-w-0">{actions}</div>}
        </div>
      )}
      <div className="flex-1">{children}</div>
      {footer && (
        <p className="border-t border-line px-4 py-2.5 text-xs leading-relaxed text-muted-foreground sm:px-5">
          {footer}
        </p>
      )}
    </section>
  );
}

/** Label above a control, used in request bars. */
export function Field({
  htmlFor,
  label,
  children,
  className,
}: {
  htmlFor?: string;
  label: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("min-w-0", className)}>
      <label
        htmlFor={htmlFor}
        className="mb-1.5 block text-xs font-semibold text-muted-foreground"
      >
        {label}
      </label>
      {children}
    </div>
  );
}

/** Shared trigger style for selects and inputs inside request bars. */
export const CONTROL_CLASS =
  "h-10 w-full rounded-md border border-line bg-surface px-3 text-[0.9375rem] text-ink shadow-none hover:border-muted-foreground data-[size=default]:h-10";
