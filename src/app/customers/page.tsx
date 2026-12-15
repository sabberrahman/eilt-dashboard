import type { Metadata } from "next";
import { CustomersPage } from "@/components/customers/CustomersPage";

export const metadata: Metadata = { title: "Customers · Poneglyph" };

export default function Page() {
  return <CustomersPage />;
}
