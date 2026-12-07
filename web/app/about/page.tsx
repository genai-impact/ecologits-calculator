import type { Metadata } from "next";

import { DocPage, DocSection } from "@/components/layout/doc-page";

export const metadata: Metadata = {
  title: "About EcoLogits",
  description: "Learn about the open-source EcoLogits project and its goal of making AI inference impacts visible.",
  alternates: { canonical: "/about/" },
};

const SECTIONS = [
  { id: "goal", label: "Why inference matters" },
  { id: "faq", label: "Questions, answered" },
  { id: "reduce", label: "Ways to reduce impacts" },
  { id: "contribute", label: "Contribute" },
];

const FAQ = [
  {
    question: "How are closed-source models assessed?",
    answer: (
      <>
        Estimates use public signals such as leaked architecture information, pricing differences,
        and benchmark parity. These assumptions are approximate and documented in the open-source
        methodology.
      </>
    ),
  },
  {
    question: "Which providers are supported?",
    answer: (
      <>
        EcoLogits currently supports language models from major API providers. See the{" "}
        <a href="https://ecologits.ai/providers/">supported provider list</a> for current coverage.
      </>
    ),
  },
  {
    question: "EcoLogits or CodeCarbon?",
    answer: (
      <>
        EcoLogits estimates the impacts of generative AI used through providers. CodeCarbon
        measures energy use and greenhouse-gas emissions for computing you run yourself.
      </>
    ),
  },
];

export default function AboutPage() {
  return (
    <DocPage
      title="Making the footprint of generative AI visible"
      sections={SECTIONS}
      intro={
        <p>
          EcoLogits Calculator raises awareness of the energy, carbon, and water impacts of AI
          inference through transparent, open methodology. It is an open-source project by
          CodeCarbon.
        </p>
      }
    >
      <DocSection id="goal" title="Why inference matters">
        <p>
          Generative AI is changing many industries, while its environmental costs remain easy to
          overlook. Training receives much of the attention, but inference impacts can add up as
          large models are used at scale. CodeCarbon created EcoLogits to estimate the footprint of
          generative AI models used through APIs.
        </p>
      </DocSection>

      <DocSection id="faq" title="Questions, answered">
        <div className="divide-y divide-line rounded-xl border border-line bg-surface">
          {FAQ.map((item) => (
            <details key={item.question} className="group px-5 py-3.5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold text-ink [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden="true" className="text-lg leading-none text-muted-foreground transition-transform group-open:rotate-45">
                  +
                </span>
              </summary>
              <p className="mt-2 text-sm leading-relaxed">{item.answer}</p>
            </details>
          ))}
        </div>
      </DocSection>

      <DocSection id="reduce" title="Ways to reduce impacts">
        <ul>
          <li>Question whether AI is needed; prefer small, specialized models.</li>
          <li>Limit usage to the task and optimize inference with techniques such as quantization.</li>
          <li>Choose efficient, lower-carbon infrastructure where possible.</li>
          <li>
            Measure continuously with <a href="https://github.com/mlco2/ecologits">EcoLogits</a> or{" "}
            <a href="https://github.com/mlco2/codecarbon">CodeCarbon</a>.
          </li>
        </ul>
      </DocSection>

      <DocSection id="contribute" title="Contribute and get in touch">
        <p>
          Feedback and contributions are welcome on{" "}
          <a href="https://github.com/mlco2/ecologits/discussions/45">GitHub discussions</a> and{" "}
          <a href="https://discord.gg/7KPzAfcN">Discord</a>. The project is licensed under{" "}
          <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>. You can also{" "}
          <a href="/support">support the project</a>.
        </p>
      </DocSection>
    </DocPage>
  );
}
