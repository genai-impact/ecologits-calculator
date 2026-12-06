import type { Metadata } from "next";

import { ExpertCompanyForm } from "@/components/company/expert-company-form";

export const metadata: Metadata = {
  title: "Expert company calculator",
  description: "Estimate and aggregate generative AI impacts across company usage scenarios.",
  alternates: { canonical: "/expert-company/" },
};

export default function ExpertCompanyPage() {
  return <ExpertCompanyForm />;
}
