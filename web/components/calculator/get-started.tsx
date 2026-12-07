const STEPS = [
  {
    title: "Enter your AI usage",
    body: "Choose a task, then pick the provider and model.",
  },
  {
    title: "See the estimated impact",
    body: "View the possible energy use, CO₂ emissions, and water consumption, with everyday equivalents.",
  },
  {
    title: "Try other modes",
    body: "Use company mode to estimate impact across your team.",
  },
];

export function GetStarted() {
  return (
    <section
      aria-labelledby="get-started"
      className="mt-10 border-y border-line py-6"
    >
      <h2
        id="get-started"
        className="text-[0.6875rem] font-semibold uppercase tracking-[0.09em] text-muted-foreground"
      >
        Get started with EcoLogits Calculator
      </h2>
      <ol className="mt-4 grid gap-5 sm:grid-cols-3 sm:gap-8">
        {STEPS.map((step, index) => (
          <li key={step.title} className="flex gap-3">
            <span
              aria-hidden="true"
              className="flex size-6 shrink-0 items-center justify-center rounded-full border border-line text-[0.75rem] font-semibold text-ink"
            >
              {index + 1}
            </span>
            <div>
              <b className="block text-[0.875rem] font-semibold text-ink">
                {step.title}
              </b>
              <p className="mt-1 text-[0.8125rem] leading-relaxed text-muted-foreground">
                {step.body}
              </p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}
