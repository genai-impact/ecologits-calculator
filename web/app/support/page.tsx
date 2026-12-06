import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Support EcoLogits",
  description: "Help keep the EcoLogits Calculator free, open-source, and maintained by its community.",
  alternates: { canonical: "/support/" },
};

export default function SupportPage() {
  return (
    <article className="grid gap-8">
      <header>
        <p className="font-semibold text-brand">Volunteer-maintained since June 2024</p>
        <h1 className="mt-2 text-3xl font-bold text-forest sm:text-4xl">Help keep this tool free and open</h1>
        <p className="mt-3 max-w-3xl text-lg text-muted-foreground">The calculator is developed and maintained on a volunteer basis by CodeCarbon members. Your support helps keep it available as a free, open-source resource.</p>
      </header>
      <section aria-labelledby="quick-help">
        <h2 id="quick-help" className="text-xl font-semibold text-forest">Quick ways to help</h2>
        <ul className="mt-2 list-disc space-y-1 pl-6 text-muted-foreground">
          <li><a className="underline" href="https://github.com/mlco2/ecologits">Star EcoLogits on GitHub.</a></li>
          <li><a className="underline" href="https://www.linkedin.com/company/ecologits/">Follow EcoLogits on LinkedIn.</a></li>
          <li><a className="underline" href="https://discord.gg/7KPzAfcN">Join the Discord community</a> or start a <a className="underline" href="https://github.com/mlco2/ecologits/discussions/45">GitHub discussion</a>.</li>
        </ul>
      </section>
      <section aria-labelledby="contribute">
        <h2 id="contribute" className="text-xl font-semibold text-forest">Contribute your way</h2>
        <p className="mt-2 max-w-3xl text-muted-foreground">Individuals can contribute to <a className="underline" href="https://github.com/mlco2/ecologits">EcoLogits</a>, the <a className="underline" href="https://github.com/mlco2/ecologits-calculator">calculator</a>, or the <a className="underline" href="https://github.com/mlco2/ecologits-api">API</a>. Organizations that benefit from this work can sponsor the project or contact <a className="underline" href="https://codecarbon.io/contact/">CodeCarbon</a> about becoming a benefactor.</p>
      </section>
    </article>
  );
}
