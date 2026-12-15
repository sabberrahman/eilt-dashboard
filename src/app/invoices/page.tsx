import { Suspense } from "react";
import { InvoicesPage } from "@/components/finance/InvoicesPage";
import "@/components/finance/finance.css";

export default function Page() {
  return (
    <Suspense>
      <InvoicesPage />
    </Suspense>
  );
}
