"use client";

import { startTransition, useActionState, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { submitEnquiry } from "@/app/enquiry-actions";
import { enquiryCategories, enquiryKinds, enquiryLimits, type EnquiryKind } from "@/lib/enquiries";

export function EnquiryForm({ kind, submissionId }: { kind: EnquiryKind; submissionId: string }) {
  const [id] = useState(submissionId);
  const [state, dispatch, pending] = useActionState(submitEnquiry.bind(null, kind), {});
  const confirmation = useRef<HTMLHeadingElement>(null);
  const bespoke = kind === "BESPOKE";

  useEffect(() => {
    if (state.reference) confirmation.current?.focus();
  }, [state.reference]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const values = new FormData(event.currentTarget);
    startTransition(() => dispatch(values));
  }

  if (state.reference) {
    return (
      <div className="enquiry-confirmation">
        <h3 tabIndex={-1} ref={confirmation}>Enquiry received</h3>
        <p>Keep your reference number for follow-up.</p>
        <p><strong>{state.reference}</strong></p>
      </div>
    );
  }

  return (
    <form action={dispatch} onSubmit={handleSubmit} className="enquiry-form">
      <input type="hidden" name="submissionId" value={id} />
      <div hidden aria-hidden="true"><label>Leave this field blank<input name="companyWebsiteCheck" autoComplete="off" tabIndex={-1} /></label></div>
      <div className="enquiry-fields">
        <label>Your name<input name="name" autoComplete="name" maxLength={enquiryLimits.name} required /></label>
        <label>Email address<input name="email" type="email" autoComplete="email" maxLength={enquiryLimits.email} required /></label>
        {!bespoke && <>
          <label>Company name<input name="company" autoComplete="organization" maxLength={enquiryLimits.company} required /></label>
          <label>Country<input name="country" autoComplete="country-name" maxLength={enquiryLimits.country} required /></label>
        </>}
        <label>Product category<select name="category" defaultValue="" required>
          <option value="" disabled>Choose a category</option>
          {enquiryCategories(kind).map((category) => <option key={category}>{category}</option>)}
        </select></label>
        {bespoke ? <>
          <label>Preferred metal (optional)<input name="metal" maxLength={enquiryLimits.short} placeholder="For example, yellow gold" /></label>
          <label>Diamond preferences (optional)<input name="diamond" maxLength={enquiryLimits.short} placeholder="For example, a round lab-grown diamond" /></label>
          <label>Approximate budget (optional)<input name="budget" maxLength={enquiryLimits.short} placeholder="Include your currency" /></label>
        </> : (
          <label>Estimated quantity<input name="quantity" type="number" min={1} max={enquiryLimits.quantity} step={1} required /></label>
        )}
        <label>Timeline (optional)<input name="timeline" maxLength={enquiryLimits.short} placeholder="Target month or delivery window" /></label>
        <label>Reference link (optional)<input name="referenceUrl" type="url" maxLength={enquiryLimits.referenceUrl} placeholder="https://" /></label>
        <label className="enquiry-wide">Enquiry details
          <textarea name="notes" rows={5} maxLength={enquiryLimits.notes} required
            placeholder={bespoke ? "Tell us about the piece, occasion or design you have in mind." :
              kind === "WHOLESALE" ? "Describe the pieces or diamonds you need and any target specifications." :
                "Describe your designs, samples or manufacturing requirements."} />
        </label>
        {bespoke && (
          <label className="enquiry-checkbox enquiry-wide">
            <input name="consultation" type="checkbox" /> I’d like a consultation
          </label>
        )}
      </div>
      <p className="configuration-note">We use your details to review and respond to your enquiry. <Link href="/privacy" className="text-link">Privacy choices</Link></p>
      {state.error && <p className="enquiry-error" role="alert">{state.error}</p>}
      <button className="outline-button filled-button" type="submit" disabled={pending}>
        {pending ? "Saving enquiry…" : `Submit ${enquiryKinds[kind]} enquiry`}
      </button>
    </form>
  );
}
