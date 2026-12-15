import type { Metadata } from "next";
import { Suspense } from "react";
import { NetworkPage } from "@/components/network/NetworkPage";

export const metadata: Metadata = { title: "Network · Poneglyph" };

export default function Page() {
  return (
    <Suspense>
      <NetworkPage />
    </Suspense>
  );
}
