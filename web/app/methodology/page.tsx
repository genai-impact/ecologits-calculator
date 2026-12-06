import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Methodology",
  description: "How EcoLogits estimates energy and environmental impacts of AI inference.",
  alternates: { canonical: "/methodology/" },
};

export default function MethodologyPage() {
  return (
    <article className="grid gap-8">
      <header>
        <p className="font-semibold text-brand">Transparent and open methodology</p>
        <h1 className="mt-2 text-3xl font-bold text-forest sm:text-4xl">How we estimate impacts</h1>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">
          EcoLogits estimates the environmental impacts of an AI request by modeling the computing
          hardware it uses, the electricity it consumes, and a share of the hardware’s lifecycle
          impacts.
        </p>
      </header>

      <section aria-labelledby="impact-model">
        <h2 id="impact-model" className="text-xl font-semibold text-forest">One request, two impact sources</h2>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          The estimate combines impacts from operating the infrastructure with impacts from
          manufacturing and transporting it.
        </p>
        <div className="mt-4 rounded-xl border border-line bg-surface p-5 text-center text-lg">
          <p>
            I<sub>request</sub> = I<sub>usage</sub> + I<sub>embodied</sub>
          </p>
          <p className="mt-2">
            I<sub>request</sub> = E<sub>request</sub> × F<sub>electricity</sub> +
            (ΔT / (B × ΔL)) × I<sub>server, embodied</sub>
          </p>
        </div>
        <ul className="mt-4 list-disc space-y-1 pl-6 text-muted-foreground">
          <li>Usage impacts come from estimated electricity use and location-specific impact factors.</li>
          <li>Embodied impacts allocate a share of server and GPU manufacturing impacts to the request.</li>
          <li>Results are estimates based on public benchmarks and provider data, not direct measurements of each request.</li>
        </ul>
      </section>

      <section aria-labelledby="impact-dimensions">
        <h2 id="impact-dimensions" className="text-xl font-semibold text-forest">What we estimate</h2>
        <ul className="mt-2 grid gap-3 sm:grid-cols-2">
          <li className="rounded-xl border border-line bg-surface p-4">
            <strong>Energy</strong>
            <p className="text-sm text-muted-foreground">Electricity used by the server and data-center cooling.</p>
          </li>
          <li className="rounded-xl border border-line bg-surface p-4">
            <strong>Climate change (GWP)</strong>
            <p className="text-sm text-muted-foreground">Greenhouse-gas emissions, expressed as CO₂ equivalent.</p>
          </li>
          <li className="rounded-xl border border-line bg-surface p-4">
            <strong>Resource use (ADPe)</strong>
            <p className="text-sm text-muted-foreground">Abiotic depletion potential for elements.</p>
          </li>
          <li className="rounded-xl border border-line bg-surface p-4">
            <strong>Water (WCF)</strong>
            <p className="text-sm text-muted-foreground">Water consumed on-site and to generate electricity.</p>
          </li>
          <li className="rounded-xl border border-line bg-surface p-4 sm:col-span-2">
            <strong>Primary energy (PE)</strong>
            <p className="text-sm text-muted-foreground">Primary energy resources associated with electricity generation.</p>
          </li>
        </ul>
      </section>

      <details className="group rounded-xl border border-line bg-surface">
        <summary className="cursor-pointer list-none p-5 font-semibold text-brand marker:hidden">
          <span className="group-open:hidden">＋ Deep dive: calculations, assumptions, and limitations</span>
          <span className="hidden group-open:inline">− Deep dive: calculations, assumptions, and limitations</span>
        </summary>
        <div className="grid gap-6 border-t border-line p-5">
          <section aria-labelledby="usage-estimate">
            <h2 id="usage-estimate" className="text-lg font-semibold text-forest">Usage impacts</h2>
            <p className="mt-2 text-muted-foreground">
              GPU energy is estimated from ML.ENERGY Leaderboard benchmarks for vLLM on NVIDIA H100
              GPUs. EcoLogits fits energy per output token to the model’s active parameter count
              (in billions) and batch size, then uses a batch size of 64. The fitted coefficients
              are α = 1.17 ×
              10<sup>−6</sup>, β = −1.12 × 10<sup>−2</sup>, and γ = 4.05 × 10<sup>−5</sup>.
              The estimate scales with output tokens and the number of GPUs needed to host the model.
            </p>
            <div className="mt-3 rounded-lg bg-soft p-4 text-center">
              E<sub>GPU</sub> = output tokens × (α × e<sup>βB</sup> × active parameters + γ)
            </div>
            <p className="mt-3 text-muted-foreground">
              Generation time is estimated from time-to-first-token and tokens-per-second
              measurements, when available. Server energy adds a baseline for non-GPU server
              components; data-center cooling is accounted for using PUE.
            </p>
            <div className="mt-3 rounded-lg bg-soft p-4 text-center">
              E<sub>request</sub> = PUE × (E<sub>server, non-GPU</sub> + GPUs × E<sub>GPU</sub>)
            </div>
            <p className="mt-3 text-muted-foreground">
              Electricity impacts use country-level electricity data: Our World in Data for GWP
              and ADEME Base Empreinte® for ADPe and PE. Water footprint combines data-center WUE
              with off-site water use from electricity generation. When country-specific data is
              unavailable, world defaults may be used and reported as warnings.
            </p>
          </section>

          <section aria-labelledby="embodied-estimate">
            <h2 id="embodied-estimate" className="text-lg font-semibold text-forest">Embodied impacts</h2>
            <p className="mt-2 text-muted-foreground">
              BoaviztAPI and published lifecycle data provide embodied impacts for a reference
              server and NVIDIA H100 GPU. These are allocated to a request according to estimated
              generation time, batch size, and an assumed three-year hardware lifetime.
            </p>
            <div className="mt-3 rounded-lg bg-soft p-4 text-center">
              I<sub>request, embodied</sub> = ΔT / (B × ΔL) × I<sub>server, embodied</sub>
            </div>
            <p className="mt-3 text-muted-foreground">
              GPU count is estimated from total model parameters, 16-bit weights, a 1.2 memory
              overhead, and 80 GB per GPU. GPU counts are rounded up to powers of two. The
              non-GPU server share is allocated according to the fraction of installed GPUs used.
            </p>
          </section>

          <section aria-labelledby="assumptions">
            <h2 id="assumptions" className="text-lg font-semibold text-forest">Assumptions and limitations</h2>
            <ul className="mt-2 list-disc space-y-2 pl-6 text-muted-foreground">
              <li>Models are assumed to run on NVIDIA H100 GPUs with 16-bit weights and vLLM; server baseline reflects an eight-GPU cloud instance.</li>
              <li>For proprietary models, model size and architecture may be inferred from public signals; estimates can therefore be uncertain.</li>
              <li>Provider locations and data-center PUE/WUE rely on public data and may not describe the facility serving a specific request.</li>
              <li>Estimates do not model multimodal inputs, networking, storage, idle infrastructure, or end-user devices. Embodied water impacts are not modeled.</li>
            </ul>
          </section>

          <p className="text-sm text-muted-foreground">
            Sources:{" "}
            <a className="underline" href="https://ml.energy/leaderboard/">ML.ENERGY</a>,{" "}
            <a className="underline" href="https://github.com/Boavizta/boaviztapi">Boavizta</a>,{" "}
            <a className="underline" href="https://ourworldindata.org/">Our World in Data</a>,{" "}
            <a className="underline" href="https://base-empreinte.ademe.fr/">ADEME</a>, and{" "}
            <a className="underline" href="https://www.wri.org/">World Resources Institute</a>.
            {" "}See the{" "}
            <a
              className="font-semibold text-brand underline"
              href="https://ecologits.ai/latest/methodology/llm_inference/"
            >
              complete EcoLogits LLM inference methodology
            </a>{" "}
            for equations, data, and references.
          </p>
        </div>
      </details>

      <section aria-labelledby="equivalents">
        <h2 id="equivalents" className="text-xl font-semibold text-forest">Everyday equivalents</h2>
        <p className="mt-2 max-w-3xl text-muted-foreground">
          Equivalents compare request energy with walking, running, electric-vehicle travel, or
          video streaming. A planetary-scale view scales one request to 1% of the world population
          each day for a year. These comparisons are reference points, not direct measurements of
          avoided impacts.
        </p>
      </section>
    </article>
  );
}
