export const enquiryKinds = {
  BESPOKE: "Bespoke",
  WHOLESALE: "Wholesale",
  PRIVATE_LABEL: "Private Label",
} as const;

export const enquiryStatuses = {
  NEW: "New",
  IN_REVIEW: "In review",
  QUOTED: "Quoted",
  CLOSED: "Closed",
} as const;

export type EnquiryKind = keyof typeof enquiryKinds;
export type EnquiryStatus = keyof typeof enquiryStatuses;

export function isEnquiryKind(value: unknown): value is EnquiryKind {
  return typeof value === "string" && Object.hasOwn(enquiryKinds, value);
}

export function isEnquiryStatus(value: unknown): value is EnquiryStatus {
  return typeof value === "string" && Object.hasOwn(enquiryStatuses, value);
}

const jewellery = ["Rings", "Earrings", "Pendants & necklaces", "Bracelets", "Wedding bands", "Other"];

export function enquiryCategories(kind: EnquiryKind) {
  return kind === "WHOLESALE" ? ["Loose diamonds", "Finished jewellery", ...jewellery] : jewellery;
}

export const enquiryLimits = {
  name: 100,
  email: 254,
  company: 160,
  country: 100,
  short: 120,
  notes: 3000,
  referenceUrl: 600,
  quantity: 2147483647,
} as const;

export const uuidPattern = /^[a-f0-9]{8}-[a-f0-9]{4}-[1-8][a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/i;

export type EnquiryFormState = { error?: string; reference?: string };
