import "server-only";

export function siteOrigin() {
  try {
    const url = new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "");
    return url.protocol === "https:" && !url.username && !url.password ? url.origin : undefined;
  } catch {
    return undefined;
  }
}

export function indexingEnabled() {
  return process.env.ORELIEN_ALLOW_INDEXING === "true" && Boolean(siteOrigin());
}

export function publishCatalogueDetails(databaseConnected: boolean) {
  return process.env.ORELIEN_PUBLISH_CATALOGUE_DETAILS === "true"
    && (databaseConnected || process.env.NODE_ENV === "development");
}

export function measurementId() {
  const id = process.env.ORELIEN_GA_MEASUREMENT_ID;
  return id && /^G-[A-Z0-9]+$/.test(id) ? id : undefined;
}
