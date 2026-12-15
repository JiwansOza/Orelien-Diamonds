"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { Globe2, X } from "lucide-react";
import { countries, currencies, type Country, type Currency } from "@/lib/catalog";
import { usePreview } from "./preview-provider";

export function RegionControl({ iconOnly = false, disabled = false }: { iconOnly?: boolean; disabled?: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const { preferences, setRegion } = usePreview();
  const [region, setDraft] = useState({ country: preferences.country, currency: preferences.currency });

  function open() {
    setDraft({ country: preferences.country, currency: preferences.currency });
    dialog.current?.showModal();
  }

  function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setRegion(region.country, region.currency);
    dialog.current?.close();
  }

  return (
    <>
      <button type="button" className={iconOnly ? "icon-control" : "footer-region"} aria-label="Country, language and currency"
        disabled={disabled} onClick={open}>
        {iconOnly ? <Globe2 size={19} strokeWidth={1.4} /> : "Country, language & currency"}
      </button>
      <dialog ref={dialog} className="store-dialog" aria-labelledby={titleId}>
        <div className="dialog-top">
          <h2 id={titleId}>Country &amp; currency</h2>
          <button className="icon-control" type="button" aria-label="Close dialog" onClick={() => dialog.current?.close()}><X size={19} strokeWidth={1.4} /></button>
        </div>
        <form className="region-form" onSubmit={save}>
          <label className="dialog-field">Country
            <select value={region.country} onChange={(event) => setDraft({ ...region, country: event.target.value as Country })}>
              {countries.map((country) => <option key={country}>{country}</option>)}
            </select>
          </label>
          <label className="dialog-field">Language<select defaultValue="English"><option value="English">English (UK)</option></select></label>
          <label className="dialog-field">Currency
            <select value={region.currency} onChange={(event) => setDraft({ ...region, currency: event.target.value as Currency })}>
              {currencies.map((currency) => <option key={currency}>{currency}</option>)}
            </select>
          </label>
          <button className="outline-button" type="submit">Save preferences</button>
        </form>
      </dialog>
    </>
  );
}
