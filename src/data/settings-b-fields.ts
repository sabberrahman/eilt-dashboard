// Settings › Custom fields: the fields added to customers and contracts.
export type FieldType = "text" | "number" | "currency" | "date" | "select" | "checkbox" | "url";

export const FIELD_TYPES: { value: FieldType; label: string }[] = [
  { value: "text", label: "Text" },
  { value: "number", label: "Number" },
  { value: "currency", label: "Currency" },
  { value: "date", label: "Date" },
  { value: "select", label: "Dropdown" },
  { value: "checkbox", label: "Checkbox" },
  { value: "url", label: "Link" },
];

export type CustomField = {
  id: string;
  name: string;
  type: FieldType;
  description: string;
  options: string[];
  /** Customers with a value; contract fields don't show it. */
  filled?: number;
};

export const CUSTOMER_FIELDS: CustomField[] = [
  { id: "f1", name: "Industry", type: "select", description: "Main market the customer sells into", options: ["SaaS", "Manufacturing", "Healthcare", "Finance", "Education"], filled: 3 },
  { id: "f2", name: "Health score", type: "number", description: "0–100, updated by Clara", options: [], filled: 3 },
  { id: "f3", name: "Renewal risk", type: "select", description: "", options: ["Low", "Medium", "High"], filled: 2 },
];

export const CONTRACT_FIELDS: CustomField[] = [{ id: "f4", name: "PO number", type: "text", description: "Customer's purchase order reference", options: [] }];
