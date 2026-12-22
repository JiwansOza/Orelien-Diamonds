"use client";

import { createContext, useCallback, useContext, useState, useSyncExternalStore } from "react";
import { countries, currencies, type Category, type Collection, type Country, type Currency, type Product } from "@/lib/catalog";

import { bagLineKey, comparisonSize, readBag, readComparison, resolveSelection, validSize, type BagLine, type ProductSelection } from "@/lib/storefront";

type Preferences = {
  country: Country;
  currency: Currency;
  wishlist: string[];
  bag: BagLine[];
  comparison: ProductSelection[];
};
type InventoryStatus = "available" | "out-of-stock" | "unavailable";
type AddResult = "added" | Exclude<InventoryStatus, "available">;

type Preview = {
  products: Product[];
  showCommercialDetails: boolean;
  collections: readonly Collection[];
  preferences: Preferences;
  category: Category;
  chooseCategory: (category: Category) => void;
  resetPreferences: () => Promise<void>;
  setRegion: (country: Country, currency: Currency) => Promise<void>;
  toggleSaved: (id: string) => Promise<void>;
  addToBag: (selection: ProductSelection, size: string) => Promise<AddResult>;
  changeBagQuantity: (key: string, amount: number) => Promise<InventoryStatus | undefined>;
  removeBagLine: (key: string) => Promise<void>;
  toggleComparison: (selection: ProductSelection) => Promise<void>;
};

const defaultPreferences: Preferences = { country: "India", currency: "INR", wishlist: [], bag: [], comparison: [] };
const storageKey = "orelien-phase-one";
const listeners = new Set<() => void>();
let cachedValue: string | null = null;
let cachedPreferences = defaultPreferences;
let memoryOnly = false;

function subscribe(listener: () => void) {
  listeners.add(listener);
  window.addEventListener("storage", listener);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", listener);
  };
}

function getPreferences(): Preferences {
  if (memoryOnly) return cachedPreferences;
  try {
    const value = window.localStorage.getItem(storageKey);
    if (value === cachedValue) return cachedPreferences;
    const parsed = (value ? JSON.parse(value) as Partial<Preferences> | null : null) ?? defaultPreferences;
    cachedPreferences = {
      country: parsed.country && countries.includes(parsed.country) ? parsed.country : defaultPreferences.country,
      currency: parsed.currency && currencies.includes(parsed.currency) ? parsed.currency : defaultPreferences.currency,
      wishlist: Array.isArray(parsed.wishlist) ? parsed.wishlist.filter((id) => typeof id === "string") : [],
      bag: readBag(parsed.bag),
      comparison: readComparison(parsed.comparison),
    };
    cachedValue = value;
  } catch {
    return cachedPreferences;
  }
  return cachedPreferences;
}

function updatePreferences(next: Preferences) {
  cachedPreferences = next;
  cachedValue = JSON.stringify(next);
  try { window.localStorage.setItem(storageKey, cachedValue); } catch { memoryOnly = true; }
  listeners.forEach((listener) => listener());
}

type Mutation<T> = { next: Preferences; result: T };
let pendingWrite = Promise.resolve();

async function mutatePreferences<T>(mutate: (current: Preferences) => Mutation<T> | Promise<Mutation<T>>): Promise<T> {
  const write = async () => {
    const current = getPreferences();
    const { next, result } = await mutate(current);
    if (next !== current) updatePreferences(next);
    return result;
  };
  // Serialize stock checks and the corresponding browser writes across tabs.
  if (navigator.locks) return await navigator.locks.request(storageKey, write);
  const next = pendingWrite.then(write);
  pendingWrite = next.then(() => {}, () => {});
  return next;
}

async function checkInventory(selection: ProductSelection, size: string, quantity: number): Promise<InventoryStatus> {
  try {
    const response = await fetch("/api/inventory/check", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: selection.productId, variantKey: selection.variantKey, size, quantity }),
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) return "unavailable";
    const result = await response.json() as { available?: boolean };
    return result.available === true ? "available" : "out-of-stock";
  } catch {
    return "unavailable";
  }
}

function readCategory(): Category {
  return new URLSearchParams(window.location.search).get("category") ?? "all";
}

const subscribeToLocation = (listener: () => void) => {
  window.addEventListener("popstate", listener);
  return () => window.removeEventListener("popstate", listener);
};
const initialCategory = (): Category => "all";

const PreviewContext = createContext<Preview | null>(null);

export function PreviewProvider({ children, products, collections, showCommercialDetails }: {
  children: React.ReactNode; products: Product[]; collections: readonly Collection[]; showCommercialDetails: boolean;
}) {
  const preferences = useSyncExternalStore(subscribe, getPreferences, () => defaultPreferences);
  const locationCategory = useSyncExternalStore(subscribeToLocation, readCategory, initialCategory);
  const [selectedCategory, setCategory] = useState<Category | null>(null);
  const currentCategory = selectedCategory ?? locationCategory;
  const category = collections.find(({ id }) => id === currentCategory)?.id ?? "all";
  const chooseCategory = useCallback((next: Category) => {
    setCategory(collections.some(({ id }) => id === next) ? next : "all");
  }, [collections]);

  return (
    <PreviewContext.Provider value={{
      products,
      collections,
      showCommercialDetails,
      preferences: { ...preferences, comparison: preferences.comparison.filter((selection) => resolveSelection(selection, products)) },
      category,
      chooseCategory,
      resetPreferences: () => mutatePreferences(() => ({ next: defaultPreferences, result: undefined })),
      setRegion: (country, currency) => mutatePreferences((current) => ({
        next: { ...current, country, currency }, result: undefined,
      })),
      toggleSaved: (id) => mutatePreferences((current) => {
        const wishlist = current.wishlist.includes(id) ? current.wishlist.filter((saved) => saved !== id) : [...current.wishlist, id];
        return { next: { ...current, wishlist }, result: undefined };
      }),
      addToBag: (selection, size) => mutatePreferences<AddResult>(async (current) => {
        const resolved = resolveSelection(selection, products);
        if (!resolved || !validSize(resolved.product, size)) return { next: current, result: "unavailable" };

        const line = { ...selection, size, quantity: 1 };
        const key = bagLineKey(line);
        const existing = current.bag.find((entry) => bagLineKey(entry) === key);
        const quantity = (existing?.quantity ?? 0) + 1;
        if (!Number.isSafeInteger(quantity)) return { next: current, result: "unavailable" };
        if (showCommercialDetails) {
          const status = await checkInventory(selection, size, quantity);
          if (status !== "available") return { next: current, result: status };
        }

        const bag = existing
          ? current.bag.map((entry) => entry === existing ? { ...entry, quantity } : entry)
          : [...current.bag, line];
        return { next: { ...current, bag }, result: "added" };
      }),
      changeBagQuantity: (key, amount) => mutatePreferences<InventoryStatus | undefined>(async (current) => {
        const existing = current.bag.find((line) => bagLineKey(line) === key);
        if (!existing) return { next: current, result: undefined };
        const quantity = existing.quantity + amount;
        if (!Number.isSafeInteger(quantity) || quantity < 1) return { next: current, result: undefined };
        if (amount > 0 && showCommercialDetails) {
          const status = await checkInventory(existing, existing.size, quantity);
          if (status !== "available") return { next: current, result: status };
        }
        const bag = current.bag.map((line) => line === existing ? { ...line, quantity } : line);
        return { next: { ...current, bag }, result: "available" };
      }),
      removeBagLine: (key) => mutatePreferences((current) => ({
        next: { ...current, bag: current.bag.filter((line) => bagLineKey(line) !== key) },
        result: undefined,
      })),
      toggleComparison: (selection) => mutatePreferences((current) => {
        const comparison = current.comparison.filter((item) => resolveSelection(item, products));
        const alreadySelected = comparison.some(({ productId }) => productId === selection.productId);
        if (alreadySelected) return {
          next: { ...current, comparison: comparison.filter(({ productId }) => productId !== selection.productId) },
          result: undefined,
        };
        if (comparison.length >= comparisonSize || !resolveSelection(selection, products)) return { next: current, result: undefined };
        return { next: { ...current, comparison: [...comparison, selection] }, result: undefined };
      }),
    }}>
      {children}
    </PreviewContext.Provider>
  );
}

export function usePreview() {
  const preview = useContext(PreviewContext);
  if (!preview) throw new Error("PreviewProvider is required");
  return preview;
}
