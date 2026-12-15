"use client";

// Reads ?map=N so "Show on the Network map" opens the map on that customer.
import { useSearchParams } from "next/navigation";
import { NetworkView } from "./NetworkView";

export function NetworkPage() {
  const map = useSearchParams().get("map");
  return <NetworkView key={map ?? ""} initialView={map ? "map" : "table"} focus={map || undefined} />;
}
