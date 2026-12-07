import { ArrowUpRight, Wrench } from "lucide-react";

/** Placeholder until the EcoLogits API exposes expert inputs. */
export function ExpertNotice() {
  return (
    <section
      id="expert-mode"
      aria-labelledby="expert-title"
      className="mt-4 flex flex-wrap items-start gap-x-4 gap-y-3 rounded-xl border border-line bg-accent-soft px-4 py-4 sm:px-5"
    >
      <Wrench aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-brand-deep" />
      <div className="min-w-0 flex-1 basis-80">
        <h2 id="expert-title" className="text-[0.9375rem] font-bold text-ink">
          Expert mode is coming back
        </h2>
        <p className="mt-1 max-w-[72ch] text-sm leading-relaxed text-muted-foreground">
          Expert mode lets you set the model’s active and total parameters,
          the data center’s PUE and WUE, and a custom electricity mix. The
          EcoLogits API does not accept these inputs yet, so this calculator
          cannot offer them. The Python library already supports them.
        </p>
      </div>
      <a
        href="https://ecologits.ai/latest/"
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex h-9 items-center gap-1 rounded-md border border-ink/25 bg-surface px-3 text-sm font-semibold text-ink transition-colors hover:border-ink"
      >
        EcoLogits docs
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </a>
    </section>
  );
}
