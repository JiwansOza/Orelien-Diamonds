import type { Metadata } from "next";
import { GuidePage } from "@/components/guide-page";
import { currencies, type Currency } from "@/lib/catalog";
import { getReferenceRates } from "@/lib/reference-currency";

export const metadata: Metadata = {
  title: "Currency Guide | Orelien Diamonds",
  description: "Compare INR, USD and GBP using indicative European Central Bank reference rates.",
};

const euroDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });

function currencyOr(input: unknown, fallback: Currency): Currency {
  return typeof input === "string" && currencies.includes(input as Currency) ? input as Currency : fallback;
}

export default async function CurrencyGuide({ searchParams }: PageProps<"/currency-guide">) {
  const { amount, from, to } = await searchParams;
  const raw = typeof amount === "string" ? amount : "";
  const source = currencyOr(from, "GBP");
  const destination = currencyOr(to, "INR");
  const valid = /^\d{1,9}(?:\.\d{1,2})?$/.test(raw) && Number(raw) > 0;
  const rates = valid && source !== destination ? await getReferenceRates() : null;
  const sourceRate = rates?.get(source);
  const destinationRate = rates?.get(destination);
  const sameDate = Boolean(sourceRate && destinationRate && sourceRate.date === destinationRate.date);
  const converted = valid && source === destination ? Number(raw)
    : valid && sameDate && sourceRate && destinationRate ? Number(raw) / sourceRate.value * destinationRate.value
    : null;

  return (
    <GuidePage title="Currency guide" intro="Compare GBP, INR and USD using European Central Bank reference rates. The result is indicative. Storefront prices are entered separately for each currency.">
      <form className="currency-form" action="/currency-guide">
        <label>Amount<input className="numeric" name="amount" type="number" step="0.01" min="0.01" max="999999999.99" required defaultValue={raw} /></label>
        <label>From<select name="from" defaultValue={source}>{currencies.map(currency => <option key={currency}>{currency}</option>)}</select></label>
        <label>To<select name="to" defaultValue={destination}>{currencies.map(currency => <option key={currency}>{currency}</option>)}</select></label>
        <button className="outline-button" type="submit">Convert</button>
      </form>
      {amount !== undefined && <p className="currency-result" role="status">
        {converted !== null ? <>
          <strong className="numeric">{new Intl.NumberFormat("en-GB", { style: "currency", currency: destination, currencyDisplay: "code" }).format(converted)}</strong>
          {source !== destination && sourceRate && <> · Reference date <time dateTime={sourceRate.date}>{euroDate.format(new Date(sourceRate.date))}</time></>}
        </> : valid ? "Matching reference rates are temporarily unavailable. Try again later." : "Enter a positive amount with up to two decimal places."}
      </p>}
      <a href="https://www.ecb.europa.eu/stats/policy_and_exchange_rates/euro_reference_exchange_rates/html/index.en.html" className="text-link">European Central Bank reference rates</a>
    </GuidePage>
  );
}
