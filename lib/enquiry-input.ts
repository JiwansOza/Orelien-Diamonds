import "server-only";
import { enquiryCategories, enquiryLimits, uuidPattern, type EnquiryKind } from "./enquiries";

export class EnquiryInputError extends Error {}

function text(form: FormData, key: string, label: string, limit: number, required = false) {
  const entry = form.get(key);
  const value = typeof entry === "string" ? entry.trim() : "";
  if (required && !value) throw new EnquiryInputError(`${label} is required.`);
  if (value.length > limit) throw new EnquiryInputError(`${label} must be ${limit} characters or fewer.`);
  return value;
}

function referenceLink(form: FormData) {
  const value = text(form, "referenceUrl", "Reference link", enquiryLimits.referenceUrl);
  if (!value) return null;
  try {
    const url = new URL(value);
    if ((url.protocol === "https:" || url.protocol === "http:") && !url.username && !url.password) return value;
  } catch {
    // Treat malformed URLs the same as unsupported schemes.
  }
  throw new EnquiryInputError("Enter a reference link starting with https:// or http://.");
}

export function parseEnquiry(kind: EnquiryKind, form: FormData) {
  const id = text(form, "submissionId", "Submission ID", 36, true).toLowerCase();
  if (!uuidPattern.test(id)) throw new EnquiryInputError("Reload the form before submitting your enquiry.");

  const name = text(form, "name", "Name", enquiryLimits.name, true);
  const email = text(form, "email", "Email address", enquiryLimits.email, true);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) throw new EnquiryInputError("Enter a valid email address.");

  const category = text(form, "category", "Product category", enquiryLimits.short, true);
  if (!enquiryCategories(kind).includes(category)) throw new EnquiryInputError("Choose a product category from the list.");
  const notes = text(form, "notes", "Enquiry details", enquiryLimits.notes, true);
  const timeline = text(form, "timeline", "Timeline", enquiryLimits.short);

  if (kind === "BESPOKE") {
    return {
      id, kind, name, email, category, notes, timeline,
      metal: text(form, "metal", "Preferred metal", enquiryLimits.short),
      diamond: text(form, "diamond", "Diamond preferences", enquiryLimits.short),
      budget: text(form, "budget", "Budget", enquiryLimits.short),
      consultation: form.get("consultation") === "on",
      referenceUrl: referenceLink(form),
    };
  }

  const company = text(form, "company", "Company name", enquiryLimits.company, true);
  const country = text(form, "country", "Country", enquiryLimits.country, true);
  const quantityInput = text(form, "quantity", "Estimated quantity", 10, true);
  const quantity = Number(quantityInput);
  if (!/^\d+$/.test(quantityInput) || !Number.isSafeInteger(quantity) || quantity < 1 || quantity > enquiryLimits.quantity) {
    throw new EnquiryInputError("Enter a positive whole number for the estimated quantity.");
  }

  return { id, kind, name, email, category, notes, timeline, company, country, quantity, referenceUrl: referenceLink(form) };
}
