import type { ReactNode } from "react";

type ImpactCardProps = {
  title: string;
  emoji: string;
  value: string;
  unit?: string;
  subtext?: ReactNode;
};

export function ImpactCard({ title, emoji, value, unit, subtext }: ImpactCardProps) {
  return (
    <div className="flex min-w-0 flex-col rounded-lg border border-border p-5">
      <div className="flex min-h-11 items-start gap-2 text-[1.05rem] font-medium leading-tight text-forest">
        <span aria-hidden="true" className="pt-0.5 text-base leading-none">
          {emoji}
        </span>
        <span className="min-w-0">{title}</span>
      </div>
      <div className="mt-4 flex items-baseline gap-1.5">
        <span className="text-3xl font-medium leading-none text-ink">{value}</span>
        {unit && <span className="text-sm font-medium text-ink">{unit}</span>}
      </div>
      <p className="mt-1.5 min-h-6 text-xs leading-tight text-muted-foreground">
        {subtext}
      </p>
    </div>
  );
}
