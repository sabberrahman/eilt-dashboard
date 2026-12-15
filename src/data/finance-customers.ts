// Customers as the Invoices, Balances and Transactions pages show them (sample data).
import type { Mesh } from "@/components/ui/entity";

export type FinCustomer = {
  name: string;
  mesh: Mesh;
  /** City and country, as on the customer picker and the invoice "Bill to" block. */
  location: string;
  /** Billing contact. */
  email: string;
  /** Customer record id (/customers/<id>); 0 when the company has no customer page. */
  id: number;
  /** "Bill to" address when it differs from the picker location. */
  address: string;
};

type Raw = [string, Mesh, string, string, number, string?];
const RAW: Raw[] = [
  ["Heritage Manufacturing", 2, "Berlin, Germany", "veronica.han@heritage.com", 1],
  ["Formosa Semiconductors", 2, "Taipei, Taiwan", "veronica.han@heritage.com", 49],
  ["Alpine Secure", 5, "Zurich, Switzerland", "lily.katty@summit.com", 30],
  ["Bosphorus Systems", 3, "Istanbul, Turkey", "john.harry@summit.com", 38],
  ["Global Dynamics Corp", 3, "San Francisco, California, United States of America", "james.baker@dynamicscorp.com", 0, "San Francisco, California"],
  ["Summit Software Systems", 3, "San Francisco, United States", "john.harry@summit.com", 2],
  ["Quantum Innovations", 1, "Paris, France", "lily.katty@heritage.com", 3],
  ["NexGen Solutions", 6, "Tokyo, Japan", "veronica.han@summit.com", 4],
  ["Synergy Tech", 4, "New York, USA", "john.harry@heritage.com", 5],
  ["Apex Dynamics", 5, "Sydney, Australia", "veronica.han@summit.com", 6],
  ["Fusion Networks", 2, "Toronto, Canada", "john.harry@heritage.com", 7],
  ["Vertex Systems", 3, "Cape Town, South Africa", "lily.katty@summit.com", 8],
  ["Cortex Technologies", 1, "Rio de Janeiro, Brazil", "veronica.han@heritage.com", 9],
  ["Pinnacle Software", 6, "Moscow, Russia", "john.harry@summit.com", 10],
  ["Elevate Digital", 4, "Beijing, China", "lily.katty@heritage.com", 11],
  ["Hyperion Labs", 5, "Dubai, UAE", "john.harry@summit.com", 12],
  ["Nimbus Data Solutions", 2, "Mumbai, India", "veronica.han@heritage.com", 13],
  ["Catalyst Cybernetics", 3, "Singapore", "john.harry@summit.com", 14],
  ["InnovaTech Corp", 1, "Seoul, South Korea", "lily.katty@heritage.com", 15],
  ["Stratosphere Innovations", 6, "Mexico City, Mexico", "veronica.han@summit.com", 16],
  ["ByteWave Technologies", 4, "Buenos Aires, Argentina", "john.harry@heritage.com", 17],
  ["Luminary Systems", 5, "Rome, Italy", "lily.katty@summit.com", 18],
  ["EchoWare Solutions", 2, "Madrid, Spain", "john.harry@heritage.com", 19],
  ["TerraTech Innovations", 3, "Lisbon, Portugal", "veronica.han@summit.com", 20],
  ["Vanguard Digital", 1, "Cairo, Egypt", "john.harry@heritage.com", 21],
  ["Celestial Technologies", 6, "Bangkok, Thailand", "lily.katty@summit.com", 22],
  ["Matrix Networks", 4, "Lagos, Nigeria", "veronica.han@heritage.com", 23],
  ["Dynamo Systems", 5, "Jakarta, Indonesia", "john.harry@summit.com", 24],
  ["Northwind Analytics", 2, "Amsterdam, Netherlands", "veronica.han@heritage.com", 25],
  ["Polaris Cloud", 3, "Stockholm, Sweden", "john.harry@summit.com", 26],
  ["Fjord Robotics", 1, "Oslo, Norway", "lily.katty@heritage.com", 27],
  ["Harbor Logistics", 6, "Copenhagen, Denmark", "veronica.han@summit.com", 28],
  ["Emerald Health Tech", 4, "Dublin, Ireland", "john.harry@heritage.com", 29],
  ["Vistula Software", 2, "Warsaw, Poland", "veronica.han@heritage.com", 31],
  ["Savanna Payments", 3, "Nairobi, Kenya", "john.harry@summit.com", 32],
  ["Lotus Commerce", 1, "Ho Chi Minh City, Vietnam", "lily.katty@heritage.com", 33],
  ["Archipelago Labs", 6, "Manila, Philippines", "veronica.han@summit.com", 34],
  ["Kiwi Data Works", 4, "Auckland, New Zealand", "john.harry@heritage.com", 35],
  ["Andes Fintech", 5, "Santiago, Chile", "lily.katty@summit.com", 36],
  ["Cumbre Digital", 2, "Bogotá, Colombia", "veronica.han@heritage.com", 37],
  ["Negev AI", 1, "Tel Aviv, Israel", "lily.katty@heritage.com", 39],
  ["Oasis Ventures", 6, "Riyadh, Saudi Arabia", "veronica.han@summit.com", 40],
  ["Aurora Networks", 4, "Helsinki, Finland", "john.harry@heritage.com", 41],
  ["Danube Cloudworks", 5, "Vienna, Austria", "lily.katty@summit.com", 42],
  ["Atomium Software", 2, "Brussels, Belgium", "veronica.han@heritage.com", 43],
  ["Straits Digital Labs", 3, "Kuala Lumpur, Malaysia", "john.harry@summit.com", 44],
  ["Inca Data Systems", 1, "Lima, Peru", "lily.katty@heritage.com", 45],
  ["Atlas Commerce", 6, "Casablanca, Morocco", "veronica.han@summit.com", 46],
  ["Aegean Technologies", 4, "Athens, Greece", "john.harry@heritage.com", 47],
  ["Vltava Interactive", 5, "Prague, Czechia", "lily.katty@summit.com", 48],
  ["Thames Creative Studio", 3, "London, United Kingdom", "john.harry@summit.com", 50],
];

/** Picker order: the first four are "Suggested", the rest "All customers". */
export const FIN_CUSTOMERS: FinCustomer[] = RAW.map(([name, mesh, location, email, id, address]) => ({ name, mesh, location, email, id, address: address ?? location }));
export const SUGGESTED_COUNT = 4;

const BY_NAME = new Map(FIN_CUSTOMERS.map((c) => [c.name, c]));
export function finCustomer(name: string): FinCustomer {
  return BY_NAME.get(name) ?? { name, mesh: 1, location: "", email: "", id: 0, address: "" };
}
export function customerHref(name: string): string | null {
  const id = BY_NAME.get(name)?.id;
  return id ? `/customers/${id}#billing` : null;
}

/** Account owners (Balances "Owner" column): avatar number for avatarBg. */
export const OWNERS: Record<string, [string, number]> = {"Matrix Networks": ["John Harry", 12], "Luminary Systems": ["Veronica Han", 8], "EchoWare Solutions": ["John Harry", 12], "Lotus Commerce": ["Jane Moore", 3], "Atomium Software": ["John Harry", 12], "Oasis Ventures": ["Lily Sinh Katty", 17], "Vltava Interactive": ["Lily Sinh Katty", 17], "Polaris Cloud": ["Veronica Han", 8], "Celestial Technologies": ["Veronica Han", 8], "Catalyst Cybernetics": ["Veronica Han", 8], "Hyperion Labs": ["Lily Sinh Katty", 17], "Apex Dynamics": ["Veronica Han", 8], "Elevate Digital": ["John Harry", 12], "Vistula Software": ["John Harry", 12], "Vanguard Digital": ["Jane Moore", 3], "Quantum Innovations": ["John Harry", 12], "Fjord Robotics": ["John Harry", 12], "Archipelago Labs": ["Veronica Han", 8], "Summit Software Systems": ["Veronica Han", 8], "InnovaTech Corp": ["John Harry", 12], "Kiwi Data Works": ["John Harry", 12]};

/** Contact names behind the billing emails. */
export const CONTACT_NAMES: Record<string, string> = {
  "john.harry": "John Harry",
  "lily.katty": "Lily Sinh Katty",
  "veronica.han": "Veronica Han",
  "james.baker": "James Karen Baker",
};
export function contactName(email: string): string {
  return CONTACT_NAMES[email.split("@")[0]] ?? email.split("@")[0];
}
