import { ImpactCard } from "@/components/impacts/impact-card";
import type { EquivalentCard } from "@/lib/impacts/equivalent-cards";

export function EquivalentGrid({ cards }: { cards: EquivalentCard[] }) {
  const columns = cards.length === 4 ? "lg:grid-cols-4" : "lg:grid-cols-3";

  return (
    <div className={`grid gap-4 sm:grid-cols-2 ${columns}`}>
      {cards.map((card) => (
        <ImpactCard
          key={card.title}
          title={card.title}
          emoji={card.emoji}
          value={card.value}
          unit={card.unit || undefined}
          subtext={card.subtext || undefined}
        />
      ))}
    </div>
  );
}
