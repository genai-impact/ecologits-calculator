import Link from "next/link";

const CITATION = `@misc{ecologits_calculator,
  author={Samuel Rincé, Adrien Banse, Valentin Defour, Caroline Jean-Pierre},
  title={EcoLogits Calculator},
  year={2025},
  howpublished= {\\url{https://calculator.ecologits.ai/}},
}

@article{ecologits_paper,
  author = {Rincé, Samuel and Banse, Adrien},
  doi = {10.21105/joss.07471},
  journal = {Journal of Open Source Software},
  month = jul,
  number = {111},
  pages = {7471},
  title = {{EcoLogits: Evaluating the Environmental Impacts of Generative AI}},
  url = {https://joss.theoj.org/papers/10.21105/joss.07471},
  volume = {10},
  year = {2025}
}`;

const LINKS = [
  { href: "https://github.com/mlco2/ecologits", label: "GitHub" },
  { href: "https://www.linkedin.com/company/ecologits/", label: "LinkedIn" },
  { href: "https://discord.gg/7KPzAfcN", label: "Discord" },
  { href: "/methodology", label: "Methodology" },
  { href: "/support", label: "Support" },
] as const;

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <div className="mx-auto grid max-w-[1240px] gap-10 px-5 py-10 text-sm text-muted-foreground sm:px-10 md:grid-cols-[1.2fr_1fr_auto]">
        <div>
          <b className="mb-1.5 block text-ink">
            Making the environmental footprint of generative AI visible.
          </b>
          <p className="max-w-[44ch]">
            EcoLogits is an open-source project developed by{" "}
            <a
              href="https://codecarbon.io/"
              className="font-medium text-brand-deep underline"
            >
              CodeCarbon
            </a>
            . Licensed under{" "}
            <a
              href="https://creativecommons.org/licenses/by-sa/4.0/?ref=chooser-v1"
              target="_blank"
              rel="license noopener noreferrer"
              className="font-medium text-brand-deep underline"
            >
              CC BY-SA 4.0
            </a>
            .
          </p>
        </div>

        <div className="self-start">
          <b className="mb-2 block text-ink">Follow the project</b>
          <nav aria-label="Project links" className="flex flex-wrap gap-4">
            {LINKS.map((link) =>
              link.href.startsWith("/") ? (
                <Link
                  key={link.href}
                  href={link.href}
                  className="font-medium text-ink hover:underline"
                >
                  {link.label}
                </Link>
              ) : (
                <a
                  key={link.href}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-medium text-ink hover:underline"
                >
                  {link.label}
                </a>
              ),
            )}
          </nav>
        </div>

        <details className="self-start">
          <summary className="cursor-pointer rounded-md border border-line bg-surface px-4 py-2 text-sm font-semibold text-ink transition-colors hover:border-ink">
            Cite EcoLogits
          </summary>
          <p className="mt-3 text-xs leading-snug text-muted-foreground">
            BibTeX citation for EcoLogits Calculator and the EcoLogits library:
          </p>
          <pre className="mt-2 max-w-sm overflow-x-auto rounded-lg bg-soft p-3 text-xs text-muted-foreground">
            <code>{CITATION}</code>
          </pre>
        </details>

        <p className="border-t border-line pt-6 text-xs leading-relaxed text-muted-foreground md:col-span-3">
          <b className="font-semibold text-ink">
            Additional credits — AI Video Impacts.
          </b>{" "}
          Research performed by Sasha Luccioni, Boris Gamazaychikov and Nidhal
          Jegham, within the GenAI Footprint Alliance, piloted by Publicis and
          with AXA, Engie, Groupe La Poste/La Banque Postale (founding members)
          and also supported by FDJ United, Accor, L’Oréal, Orange, Renault
          Group.
        </p>
      </div>
    </footer>
  );
}
