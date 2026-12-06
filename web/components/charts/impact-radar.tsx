"use client";

import {
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  type TooltipContentProps,
} from "recharts";

import type { RadarDatum } from "@/lib/comparison/duel";

type RadarTooltipProps = TooltipContentProps<number, string> & {
  labelA: string;
  labelB: string;
};

function RadarTooltip({ active, payload, labelA, labelB }: RadarTooltipProps) {
  if (!active || !payload?.length) {
    return null;
  }
  const datum = payload[0].payload as RadarDatum;

  return (
    <div className="rounded-md border border-border bg-surface px-3 py-2 text-xs shadow-sm">
      <p className="mb-1 font-semibold text-ink">{datum.category}</p>
      <p className="text-forest">
        {labelA}: <span className="font-medium">{datum.aLabel}</span>
      </p>
      <p className="text-muted-foreground">
        {labelB}: <span className="font-medium">{datum.bLabel}</span>
      </p>
    </div>
  );
}

type ImpactRadarProps = {
  data: RadarDatum[];
  labelA: string;
  labelB: string;
};

export function ImpactRadar({ data, labelA, labelB }: ImpactRadarProps) {
  return (
    <ResponsiveContainer width="100%" height={480}>
      <RadarChart data={data} outerRadius="70%">
        <PolarGrid stroke="var(--border)" />
        <PolarAngleAxis
          dataKey="category"
          tick={{ fill: "var(--ink)", fontSize: 11 }}
        />
        <PolarRadiusAxis domain={[0, 1]} tick={false} axisLine={false} />
        <Radar
          name={labelA}
          dataKey="a"
          stroke="var(--brand-deep)"
          fill="var(--brand-deep)"
          fillOpacity={0.2}
          strokeWidth={2}
          isAnimationActive={false}
        />
        <Radar
          name={labelB}
          dataKey="b"
          stroke="var(--ink)"
          fill="var(--ink)"
          fillOpacity={0.15}
          strokeWidth={2}
          strokeDasharray="4 4"
          isAnimationActive={false}
        />
        <Tooltip
          content={(props) => (
            <RadarTooltip
              {...(props as TooltipContentProps<number, string>)}
              labelA={labelA}
              labelB={labelB}
            />
          )}
        />
        <Legend
          wrapperStyle={{ fontSize: 12, color: "var(--ink)" }}
          verticalAlign="bottom"
        />
      </RadarChart>
    </ResponsiveContainer>
  );
}
