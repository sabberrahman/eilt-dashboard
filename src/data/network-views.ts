// Network sample data: who sits in each saved tab.
import { PEOPLE } from "./network";
import type { NetPerson } from "./network-types";

/** Used to talk, quiet for 2+ weeks. */
export const GOING_COLD = ["ct-5-2", "ct-41-2", "ct-50-1", "ct-34-1", "ct-13-2", "ct-48-3", "ct-43-1", "ct-33-1", "ct-35-1", "ct-30-1"];

const CUSTOMER_COMPANIES = new Set(PEOPLE.filter((p) => p.id.startsWith("ct-")).map((p) => p.company));

/** Someone at a company that is already a customer (a contact found by email can be one too). */
export const isCustomer = (p: NetPerson) => CUSTOMER_COMPANIES.has(p.company);
