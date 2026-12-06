import { Suspense } from "react";

import { Calculator } from "@/components/calculator/calculator";

export default function CalculatorPage() {
  return (
    <Suspense fallback={null}>
      <Calculator />
    </Suspense>
  );
}
