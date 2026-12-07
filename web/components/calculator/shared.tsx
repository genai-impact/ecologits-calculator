import Link from "next/link";
import type { ReactNode } from "react";

import type { Composition } from "@/components/calculator/impact-ledger";
import type { EstimationImpacts } from "@/lib/api/client";
import { compositionPercent } from "@/lib/impacts/ledger";
import { cn } from "@/lib/utils";

/** Running-the-model share for the impacts that have an embodied part. */
export function compositionOf(
  impacts: EstimationImpacts | undefined,
): Composition {
  const usage = impacts?.usage;
  const embodied = impacts?.embodied;
  if (!usage || !embodied) {
    return {};
  }
  return {
    gwp: compositionPercent(usage.gwp, embodied.gwp),
    adpe: compositionPercent(usage.adpe, embodied.adpe),
  };
}

export function ApiSource() {
  return (
    <>
      Source: EcoLogits API. Estimates, not measurements.{" "}
      <Link href="/methodology" className="font-medium text-ink underline">
        Methodology
      </Link>
    </>
  );
}


/** Loading, empty or error message shown inside a panel body. */
export function StatusLine({
  error = false,
  children,
}: {
  error?: boolean;
  children: ReactNode;
}) {
  return (
    <p
      role={error ? "alert" : undefined}
      className={cn(
        "px-4 py-6 text-sm sm:px-5",
        error ? "text-destructive" : "text-muted-foreground",
      )}
    >
      {children}
    </p>
  );
}
