import type { Metadata } from "next";

import { DocPage, DocSection } from "@/components/layout/doc-page";

export const metadata: Metadata = {
  title: "Support EcoLogits",
  description: "Help keep the EcoLogits Calculator free, open-source, and maintained by its community.",
  alternates: { canonical: "/support/" },
};

const SECTIONS = [
  { id: "quick-help", label: "Quick ways to help" },
  { id: "contribute", label: "Contribute your way" },
];

export default function SupportPage() {
  return (
    <DocPage
      title="Help keep this tool free and open"
      sections={SECTIONS}
      intro={
        <p>
          The calculator has been developed and maintained on a volunteer basis by CodeCarbon
          members since June 2024. Your support helps keep it available as a free, open-source
          resource.
        </p>
      }
    >
      <DocSection id="quick-help" title="Quick ways to help">
        <ul>
          <li><a href="https://github.com/mlco2/ecologits">Star EcoLogits on GitHub.</a></li>
          <li><a href="https://www.linkedin.com/company/ecologits/">Follow EcoLogits on LinkedIn.</a></li>
          <li>
            <a href="https://discord.gg/7KPzAfcN">Join the Discord community</a> or start a{" "}
            <a href="https://github.com/mlco2/ecologits/discussions/45">GitHub discussion</a>.
          </li>
        </ul>
      </DocSection>
      <DocSection id="contribute" title="Contribute your way">
        <p>
          Individuals can contribute to <a href="https://github.com/mlco2/ecologits">EcoLogits</a>,
          the <a href="https://github.com/mlco2/ecologits-calculator">calculator</a>, or the{" "}
          <a href="https://github.com/mlco2/ecologits-api">API</a>. Organizations that benefit from
          this work can sponsor the project or contact{" "}
          <a href="https://codecarbon.io/contact/">CodeCarbon</a> about becoming a benefactor.
        </p>
      </DocSection>
    </DocPage>
  );
}
