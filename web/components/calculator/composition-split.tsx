import type { EstimationImpacts } from "@/lib/api/client";
import { compositionPercent } from "@/lib/impacts/ledger";

type SplitRow = {
  label: string;
  percent: number;
  color: string;
};

function splitRows(impacts: EstimationImpacts | undefined): SplitRow[] {
  const usage = impacts?.usage;
  const embodied = impacts?.embodied;
  if (!usage || !embodied) {
    return [];
  }

  return [
    {
      label: "Carbon footprint",
      percent: compositionPercent(usage.gwp, embodied.gwp),
      color: "var(--c-carbon)",
    },
    {
      label: "Metals & minerals",
      percent: compositionPercent(usage.adpe, embodied.adpe),
      color: "var(--c-min)",
    },
  ];
}

export function CompositionSplit({
  impacts,
}: {
  impacts: EstimationImpacts | undefined;
}) {
  const rows = splitRows(impacts);
  if (rows.length === 0) {
    return null;
  }

  return (
    <section className="mt-14">
      <h2 className="text-[1.0625rem] font-semibold tracking-[-0.01em] text-ink">
        Running the model vs. building the hardware
      </h2>
      <p className="mt-1 mb-5 max-w-[60ch] text-[0.875rem] leading-relaxed text-muted-foreground">
        Part of the impact comes from manufacturing the GPUs and servers, spread
        over their lifetime. Electricity and water are counted at use only.
      </p>

      <div className="grid gap-3">
        {rows.map((row) => {
          const use = Math.round(row.percent);
          return (
            <div
              key={row.label}
              className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-2 text-[0.875rem] md:grid-cols-[190px_minmax(0,1fr)_104px] md:gap-6"
            >
              <span className="font-medium text-ink">{row.label}</span>
              <div
                aria-hidden="true"
                className="order-3 col-span-2 flex h-2 overflow-hidden rounded-sm bg-soft md:order-none md:col-span-1"
              >
                <span
                  className="block h-full"
                  style={{ width: `${use}%`, background: row.color }}
                />
                <span
                  className="block h-full"
                  style={{
                    width: `${100 - use}%`,
                    background: `color-mix(in srgb, ${row.color} 35%, transparent)`,
                  }}
                />
              </div>
              <span className="text-right text-[0.75rem] text-muted-foreground">
                {use}% / {100 - use}%
              </span>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex gap-6 text-[0.75rem] text-muted-foreground">
        <span>
          <i className="mr-1.5 inline-block size-2 rounded-[2px] bg-ink align-[-1px]" />
          Running the model
        </span>
        <span>
          <i className="mr-1.5 inline-block size-2 rounded-[2px] bg-ink/30 align-[-1px]" />
          Building the hardware
        </span>
      </div>
    </section>
  );
}
