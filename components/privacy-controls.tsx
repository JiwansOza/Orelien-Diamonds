"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Script from "next/script";
import Link from "next/link";
import { usePreview } from "./preview-provider";

const preferenceEvent = "orelien:privacy";
const analyticsKey = "orelien-analytics";
const motionKey = "orelien-motion";
const defaultChoices = "unselected:system";
let memory = defaultChoices;

function subscribe(listener: () => void) {
  window.addEventListener(preferenceEvent, listener);
  window.addEventListener("storage", listener);
  return () => {
    window.removeEventListener(preferenceEvent, listener);
    window.removeEventListener("storage", listener);
  };
}

function clearAnalyticsCookies() {
  for (const cookie of document.cookie.split(";")) {
    const name = cookie.trim().split("=")[0];
    if (!/^_ga(?:_[A-Z0-9]+)?$/.test(name)) continue;
    document.cookie = `${name}=; Max-Age=0; path=/`;
    document.cookie = `${name}=; Max-Age=0; path=/; domain=${location.hostname}`;
  }
}

function readChoices() {
  try {
    const analytics = localStorage.getItem(analyticsKey);
    const motion = localStorage.getItem(motionKey);
    return `${analytics === "yes" || analytics === "no" ? analytics : "unselected"}:${motion === "still" ? "still" : "system"}`;
  } catch {
    return memory;
  }
}

function saveChoices(analytics: string, motion: string) {
  memory = `${analytics}:${motion}`;
  try {
    localStorage.setItem(analyticsKey, analytics);
    localStorage.setItem(motionKey, motion);
  } catch {
    // Keep the choice for this tab if device storage is unavailable.
  }
  window.dispatchEvent(new Event(preferenceEvent));
}

function useChoices() {
  return useSyncExternalStore(subscribe, readChoices, () => defaultChoices).split(":");
}

export function StorefrontPreferences({ measurement }: { measurement?: string }) {
  const [analytics, motion] = useChoices();

  useEffect(() => {
    document.documentElement.dataset.storefrontMotion = motion;
    window.dispatchEvent(new Event("orelien:motion"));
    return () => {
      delete document.documentElement.dataset.storefrontMotion;
      window.dispatchEvent(new Event("orelien:motion"));
    };
  }, [motion]);

  useEffect(() => {
    if (!measurement) return;
    Object.assign(window, { [`ga-disable-${measurement}`]: analytics !== "yes" });
    if (analytics === "no") clearAnalyticsCookies();
  }, [analytics, measurement]);

  if (!measurement) return null;
  if (analytics === "unselected") {
    return <aside className="privacy-banner" aria-label="Analytics choices">
      <p>Allow optional analytics to help improve this site? Your bag and other saved preferences work either way.</p>
      <div className="guide-links">
        <button className="outline-button filled-button" type="button" onClick={() => saveChoices("yes", motion)}>Allow analytics</button>
        <button className="outline-button" type="button" onClick={() => saveChoices("no", motion)}>Use essential storage only</button>
        <Link href="/privacy" className="text-link">Privacy choices</Link>
      </div>
    </aside>;
  }
  if (analytics !== "yes") return null;
  return <>
    <Script src={`https://www.googletagmanager.com/gtag/js?id=${measurement}`} strategy="afterInteractive" />
    <Script id="orelien-analytics" strategy="afterInteractive">
      {`window.dataLayer = window.dataLayer || [];
      function gtag(){window.dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', '${measurement}', {allow_google_signals:false, allow_ad_personalization_signals:false, cookie_domain:'none'});`}
    </Script>
  </>;
}

export function PrivacyControls({ analyticsConfigured }: { analyticsConfigured: boolean }) {
  const [analytics, motion] = useChoices();
  const [message, setMessage] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);
  const { resetPreferences } = usePreview();
  return <div className="privacy-options">
    {analyticsConfigured && <label>
      <input type="checkbox" checked={analytics === "yes"} onChange={(event) => saveChoices(event.target.checked ? "yes" : "no", motion)} />
      Allow optional analytics
    </label>}
    <label>
      <input type="checkbox" checked={motion === "still"} onChange={(event) => saveChoices(analytics, event.target.checked ? "still" : "system")} />
      Use a still image for the homepage ring
    </label>
    {!confirmClear
      ? <button type="button" className="outline-button" onClick={() => setConfirmClear(true)}>Clear saved storefront items</button>
      : <div className="guide-links"><button type="button" className="outline-button" onClick={async () => {
        await resetPreferences();
        setConfirmClear(false);
        setMessage("Bag, wishlist, comparison and region preferences cleared.");
      }}>Confirm clear</button><button className="text-link" type="button" onClick={() => setConfirmClear(false)}>Cancel</button></div>}
    <p role="status">{message}</p>
  </div>;
}
