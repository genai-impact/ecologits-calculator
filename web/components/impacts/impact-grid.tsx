import { ImpactCard } from "@/components/impacts/impact-card";
import {
  type FormattedImpacts,
  type ImpactKind,
  formatNumber,
} from "@/lib/impacts/format";

const IMPACT_CARDS: Record<
  ImpactKind,
  { title: string; emoji: string }
> = {
  energy: { title: "Electricity", emoji: "⚡️" },
  gwp: { title: "Carbon Footprint", emoji: "🌍️" },
  wcf: { title: "Water", emoji: "🚰" },
  adpe: { title: "Metals & Minerals", emoji: "🪨" },
  pe: { title: "Fossile Fuels", emoji: "⛽️" },
};

type ImpactGridProps = {
  impacts: FormattedImpacts;
  kinds: ImpactKind[];
};

export function ImpactGrid({ impacts, kinds }: ImpactGridProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {kinds.map((kind) => {
        const impact = impacts[kind];
        const { title, emoji } = IMPACT_CARDS[kind];
        const subtext =
          impact.min !== undefined && impact.max !== undefined
            ? `between ${formatNumber(impact.min)}-${formatNumber(impact.max)} ${impact.unit}`
            : undefined;

        return (
          <ImpactCard
            key={kind}
            title={title}
            emoji={emoji}
            value={formatNumber(impact.value)}
            unit={impact.unit}
            subtext={subtext}
          />
        );
      })}
    </div>
  );
}
