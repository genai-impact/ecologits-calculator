import type { Metadata } from "next";

import { DocPage, DocSection, Formula } from "@/components/layout/doc-page";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How EcoLogits estimates energy and environmental impacts of AI inference.",
  alternates: { canonical: "/methodology/" },
};

const SECTIONS = [
  { id: "impact-model", label: "Two impact sources" },
  { id: "impact-dimensions", label: "What we estimate" },
  { id: "usage-estimate", label: "Usage impacts" },
  { id: "embodied-estimate", label: "Embodied impacts" },
  { id: "assumptions", label: "Assumptions and limits" },
  { id: "equivalents", label: "Everyday equivalents" },
  { id: "sources", label: "Sources" },
];

const DIMENSIONS = [
  { name: "Energy", detail: "Electricity used by the server and data-center cooling.", color: "var(--c-elec)" },
  { name: "Climate change (GWP)", detail: "Greenhouse-gas emissions, expressed as CO₂ equivalent.", color: "var(--c-carbon)" },
  { name: "Water (WCF)", detail: "Water consumed on-site and to generate electricity.", color: "var(--c-water)" },
  { name: "Resource use (ADPe)", detail: "Abiotic depletion potential for elements.", color: "var(--c-min)" },
  { name: "Primary energy (PE)", detail: "Primary energy resources associated with electricity generation.", color: "var(--text-muted)" },
];

export default function MethodologyPage() {
  return (
    <DocPage
      title="How we estimate impacts"
      sections={SECTIONS}
      intro={
        <p>
          EcoLogits estimates the environmental impacts of an AI request by modeling the computing
          hardware it uses, the electricity it consumes, and a share of the hardware’s lifecycle
          impacts.
        </p>
      }
    >
      <DocSection id="impact-model" title="One request, two impact sources">
        <p>
          The estimate combines impacts from operating the infrastructure with impacts from
          manufacturing and transporting it.
        </p>
        <Formula caption="Usage impacts plus a share of embodied hardware impacts.">
          <p>
            I<sub>request</sub> = I<sub>usage</sub> + I<sub>embodied</sub>
          </p>
          <p>
            I<sub>request</sub> = E<sub>request</sub> × F<sub>electricity</sub> + (ΔT / (B × ΔL)) ×
            I<sub>server, embodied</sub>
          </p>
        </Formula>
        <ul>
          <li>Usage impacts come from estimated electricity use and location-specific impact factors.</li>
          <li>Embodied impacts allocate a share of server and GPU manufacturing impacts to the request.</li>
          <li>Results are estimates based on public benchmarks and provider data, not direct measurements of each request.</li>
        </ul>
      </DocSection>

      <DocSection id="impact-dimensions" title="What we estimate">
        <dl className="divide-y divide-line rounded-xl border border-line bg-surface">
          {DIMENSIONS.map((dimension) => (
            <div key={dimension.name} className="grid gap-1 px-5 py-3 sm:grid-cols-[13rem_minmax(0,1fr)] sm:gap-4">
              <dt className="flex items-center gap-2.5 font-semibold text-ink">
                <span aria-hidden="true" className="size-2.5 shrink-0 rounded-[2px]" style={{ background: dimension.color }} />
                {dimension.name}
              </dt>
              <dd className="text-sm">{dimension.detail}</dd>
            </div>
          ))}
        </dl>
      </DocSection>

      <DocSection id="usage-estimate" title="Usage impacts">
        <p>
          GPU energy is estimated from ML.ENERGY Leaderboard benchmarks for vLLM on NVIDIA H100
          GPUs. EcoLogits fits energy per output token to the model’s active parameter count (in
          billions) and batch size, then uses a batch size of 64. The fitted coefficients are α =
          1.17 × 10<sup>−6</sup>, β = −1.12 × 10<sup>−2</sup>, and γ = 4.05 × 10<sup>−5</sup>. The
          estimate scales with output tokens and the number of GPUs needed to host the model.
        </p>
        <Formula caption="Fitted on ML.ENERGY Leaderboard benchmarks.">
          <p>
            E<sub>GPU</sub> = output tokens × (α × e<sup>βB</sup> × active parameters + γ)
          </p>
        </Formula>
        <p>
          Generation time is estimated from time-to-first-token and tokens-per-second measurements,
          when available. Server energy adds a baseline for non-GPU server components; data-center
          cooling is accounted for using PUE.
        </p>
        <Formula>
          <p>
            E<sub>request</sub> = PUE × (E<sub>server, non-GPU</sub> + GPUs × E<sub>GPU</sub>)
          </p>
        </Formula>
        <p>
          Electricity impacts use country-level electricity data: Our World in Data for GWP and
          ADEME Base Empreinte® for ADPe and PE. Water footprint combines data-center WUE with
          off-site water use from electricity generation. When country-specific data is unavailable,
          world defaults may be used and reported as warnings.
        </p>
      </DocSection>

      <DocSection id="embodied-estimate" title="Embodied impacts">
        <p>
          BoaviztAPI and published lifecycle data provide embodied impacts for a reference server
          and NVIDIA H100 GPU. These are allocated to a request according to estimated generation
          time, batch size, and an assumed three-year hardware lifetime.
        </p>
        <Formula caption="Embodied data from BoaviztAPI and published lifecycle assessments.">
          <p>
            I<sub>request, embodied</sub> = ΔT / (B × ΔL) × I<sub>server, embodied</sub>
          </p>
        </Formula>
        <p>
          GPU count is estimated from total model parameters, 16-bit weights, a 1.2 memory overhead,
          and 80 GB per GPU. GPU counts are rounded up to powers of two. The non-GPU server share is
          allocated according to the fraction of installed GPUs used.
        </p>
      </DocSection>

      <DocSection id="assumptions" title="Assumptions and limitations">
        <ul>
          <li>Models are assumed to run on NVIDIA H100 GPUs with 16-bit weights and vLLM; server baseline reflects an eight-GPU cloud instance.</li>
          <li>For proprietary models, model size and architecture may be inferred from public signals; estimates can therefore be uncertain.</li>
          <li>Provider locations and data-center PUE/WUE rely on public data and may not describe the facility serving a specific request.</li>
          <li>Estimates do not model multimodal inputs, networking, storage, idle infrastructure, or end-user devices. Embodied water impacts are not modeled.</li>
        </ul>
      </DocSection>

      <DocSection id="equivalents" title="Everyday equivalents">
        <p>
          Equivalents compare request energy with walking, running, electric-vehicle travel, or
          video streaming. A planetary-scale view scales one request to 1% of the world population
          each day for a year. These comparisons are reference points, not direct measurements of
          avoided impacts.
        </p>
      </DocSection>

      <DocSection id="sources" title="Sources">
        <p>
          <a href="https://ml.energy/leaderboard/">ML.ENERGY</a>,{" "}
          <a href="https://github.com/Boavizta/boaviztapi">Boavizta</a>,{" "}
          <a href="https://ourworldindata.org/">Our World in Data</a>,{" "}
          <a href="https://base-empreinte.ademe.fr/">ADEME</a>, and{" "}
          <a href="https://www.wri.org/">World Resources Institute</a>. See the{" "}
          <a href="https://ecologits.ai/latest/methodology/llm_inference/">
            complete EcoLogits LLM inference methodology
          </a>{" "}
          for equations, data, and references.
        </p>
      </DocSection>
    </DocPage>
  );
}
