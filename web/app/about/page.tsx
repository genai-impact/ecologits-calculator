import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About EcoLogits",
  description: "Learn about the open-source EcoLogits project and its goal of making AI inference impacts visible.",
  alternates: { canonical: "/about/" },
};

export default function AboutPage() {
  return (
    <article className="grid gap-8">
      <header>
        <p className="font-semibold text-brand">Open-source project by CodeCarbon</p>
        <h1 className="mt-2 text-3xl font-bold text-forest sm:text-4xl">Making the footprint of generative AI visible</h1>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">
          EcoLogits Calculator raises awareness of the energy, carbon, and water impacts of AI inference through transparent, open methodology.
        </p>
      </header>
      <section aria-labelledby="goal">
        <h2 id="goal" className="text-xl font-semibold text-forest">Why inference matters</h2>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Generative AI is changing many industries, while its environmental costs remain easy to overlook. Training receives much of the attention, but inference impacts can add up as large models are used at scale. CodeCarbon created EcoLogits to estimate the footprint of generative AI models used through APIs.
        </p>
      </section>
      <section aria-labelledby="faq">
        <h2 id="faq" className="text-xl font-semibold text-forest">Questions, answered</h2>
        <div className="mt-3 grid gap-3">
          <details className="rounded-xl border border-line bg-surface p-4">
            <summary className="cursor-pointer font-semibold">How are closed-source models assessed?</summary>
            <p className="mt-2 text-muted-foreground">Estimates use public signals such as leaked architecture information, pricing differences, and benchmark parity. These assumptions are approximate and documented in the open-source methodology.</p>
          </details>
          <details className="rounded-xl border border-line bg-surface p-4">
            <summary className="cursor-pointer font-semibold">Which providers are supported?</summary>
            <p className="mt-2 text-muted-foreground">EcoLogits currently supports language models from major API providers. See the <a className="underline" href="https://ecologits.ai/providers/">supported provider list</a> for current coverage.</p>
          </details>
          <details className="rounded-xl border border-line bg-surface p-4">
            <summary className="cursor-pointer font-semibold">EcoLogits or CodeCarbon?</summary>
            <p className="mt-2 text-muted-foreground">EcoLogits estimates the impacts of generative AI used through providers. CodeCarbon measures energy use and greenhouse-gas emissions for computing you run yourself.</p>
          </details>
        </div>
      </section>
      <section aria-labelledby="reduce">
        <h2 id="reduce" className="text-xl font-semibold text-forest">Ways to reduce impacts</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6 text-muted-foreground">
          <li>Question whether AI is needed; prefer small, specialized models.</li>
          <li>Limit usage to the task and optimize inference with techniques such as quantization.</li>
          <li>Choose efficient, lower-carbon infrastructure where possible.</li>
          <li>Measure continuously with <a className="underline" href="https://github.com/mlco2/ecologits">EcoLogits</a> or <a className="underline" href="https://github.com/mlco2/codecarbon">CodeCarbon</a>.</li>
        </ul>
      </section>
      <section aria-labelledby="contribute">
        <h2 id="contribute" className="text-xl font-semibold text-forest">Contribute and get in touch</h2>
        <p className="mt-2 text-muted-foreground">Feedback and contributions are welcome on <a className="underline" href="https://github.com/mlco2/ecologits/discussions/45">GitHub discussions</a> and <a className="underline" href="https://discord.gg/7KPzAfcN">Discord</a>. The project is licensed under <a className="underline" href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.</p>
      </section>
    </article>
  );
}
