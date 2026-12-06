import type { Metadata } from "next";

import { ComparisonPage } from "@/components/comparison/comparison-page";

export const metadata: Metadata = {
  title: "Compare AI model impacts",
  description: "Compare estimated energy and environmental impacts across generative AI models.",
  alternates: { canonical: "/model-comparison/" },
};

export default function ModelComparisonPage() {
  return <ComparisonPage />;
}
