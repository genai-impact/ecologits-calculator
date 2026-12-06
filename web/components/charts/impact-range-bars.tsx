"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  ErrorBar,
  LabelList,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

import { formatNumber } from "@/lib/impacts/format";
import { splitProviderModel } from "@/lib/comparison/duel";

export type RangeBarRow = {
  label: string;
  mean: number;
  min: number;
  max: number;
};

type ChartRow = RangeBarRow & { error: [number, number]; text: string };

type TickProps = {
  x?: number;
  y?: number;
  payload?: { value?: string };
};

function ModelTick({ x = 0, y = 0, payload }: TickProps) {
  const label = payload?.value ?? "";
  const { provider, model } = splitProviderModel(label);

  return (
    <g transform={`translate(${x},${y})`}>
      <text
        x={-8}
        y={provider ? -3 : 4}
        textAnchor="end"
        fill="var(--ink)"
        fontSize={12}
        fontWeight={600}
      >
        {model}
      </text>
      {provider && (
        <text
          x={-8}
          y={11}
          textAnchor="end"
          fill="var(--muted-foreground)"
          fontSize={10}
          fontStyle="italic"
        >
          {provider.toUpperCase()}
        </text>
      )}
    </g>
  );
}

type ImpactRangeBarsProps = {
  rows: RangeBarRow[];
  impactLabel: string;
  unit: string;
};

export function ImpactRangeBars({
  rows,
  impactLabel,
  unit,
}: ImpactRangeBarsProps) {
  const xMax = Math.max(...rows.map((row) => Math.max(row.max, row.mean)));
  if (!(xMax > 0)) {
    return (
      <p className="text-sm text-muted-foreground">
        No positive values to plot.
      </p>
    );
  }

  const data: ChartRow[] = rows.map((row) => ({
    ...row,
    error: [row.mean - row.min, row.max - row.mean],
    text:
      row.max > row.min
        ? `${formatNumber(row.mean)} ${unit} ± ${formatNumber((row.max - row.min) / 2)} ${unit}`
        : `${formatNumber(row.mean)} ${unit}`,
  }));

  return (
    <div>
      <h3 className="mb-2 text-center text-sm font-semibold text-ink">
        {impactLabel} by model by task ({unit})
      </h3>
      <ResponsiveContainer
        width="100%"
        height={Math.max(280, 100 + 90 * rows.length)}
      >
        <BarChart
          data={data}
          layout="vertical"
          margin={{ left: 8, right: 40, top: 10, bottom: 30 }}
          barCategoryGap="45%"
        >
          <CartesianGrid horizontal={false} stroke="var(--border)" />
          <XAxis
            type="number"
            domain={[0, xMax * 1.02]}
            tickFormatter={(value: number) => formatNumber(value)}
            stroke="var(--muted-foreground)"
            fontSize={11}
            tickLine={false}
          />
          <YAxis
            type="category"
            dataKey="label"
            width={190}
            tick={<ModelTick />}
            axisLine={false}
            tickLine={false}
          />
          <Bar
            dataKey="mean"
            fill="var(--brand-deep)"
            barSize={22}
            radius={[0, 4, 4, 0]}
            isAnimationActive={false}
          >
            <ErrorBar
              dataKey="error"
              direction="x"
              width={6}
              stroke="var(--ink)"
              strokeWidth={2}
            />
            <LabelList
              dataKey="text"
              position="insideLeft"
              fill="#ffffff"
              fontSize={11}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
