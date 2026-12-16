import "server-only";
import { currencies, type Currency } from "./catalog";

const endpoint = "https://data-api.ecb.europa.eu/service/data/EXR/D.GBP+INR+USD.EUR.SP00.A?lastNObservations=1&format=csvdata";

export async function getReferenceRates() {
  try {
    const response = await fetch(endpoint, {
      headers: { Accept: "text/csv" },
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return null;
    const [header, ...lines] = (await response.text()).trim().split(/\r?\n/);
    const columns = header.split(",");
    const currencyColumn = columns.indexOf("CURRENCY");
    const dateColumn = columns.indexOf("TIME_PERIOD");
    const valueColumn = columns.indexOf("OBS_VALUE");
    if ([currencyColumn, dateColumn, valueColumn].includes(-1)) return null;
    const rates = new Map<Currency, { date: string; value: number }>();
    for (const line of lines) {
      const fields = line.split(",");
      const currency = fields[currencyColumn] as Currency;
      const date = fields[dateColumn];
      const value = Number(fields[valueColumn]);
      if (currencies.includes(currency) && /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isFinite(value) && value > 0) {
        rates.set(currency, { date, value });
      }
    }
    return rates;
  } catch {
    return null;
  }
}
