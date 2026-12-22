"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { ChevronDown, Heart, Menu, Search, ShoppingBag, X } from "lucide-react";
import { collectionPath, productPath } from "@/lib/catalog";
import { bagCount } from "@/lib/storefront";
import { usePreview } from "./preview-provider";
import { RegionControl } from "./region-control";

type Panel = "search" | "wishlist";

const subscribeToHydration = () => () => {};
const hydrationSnapshot = () => true;
const serverHydrationSnapshot = () => false;

export function Brand() {
  return <Link className="wordmark" href="/" aria-label="Orelien Diamonds home">ORELIEN<span>DIAMONDS</span></Link>;
}

function IconButton({ label, children, onClick, disabled = false }: { label: string; children: ReactNode; onClick: () => void; disabled?: boolean }) {
  return <button type="button" className="icon-control" aria-label={label} onClick={onClick} disabled={disabled}>{children}</button>;
}

function searchText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase("en-GB");
}

const panelTitles: Record<Panel, string> = {
  search: "Find a piece",
  wishlist: "Your wishlist",
};

export function SiteHeader() {
  const ready = useSyncExternalStore(subscribeToHydration, hydrationSnapshot, serverHydrationSnapshot);
  const [compact, setCompact] = useState(false);
  const [mobile, setMobile] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [panel, setPanel] = useState<Panel>("search");
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);
  const collectionToggle = useRef<HTMLButtonElement>(null);
  const { preferences, products, collections, toggleSaved } = usePreview();
  const quantity = bagCount(preferences.bag);

  useEffect(() => {
    const updateHeader = () => {
      const position = window.scrollY;
      if (position > 130) setCompact(true);
      else if (position < 70) setCompact(false);
    };
    updateHeader();
    window.addEventListener("scroll", updateHeader, { passive: true });
    return () => window.removeEventListener("scroll", updateHeader);
  }, []);

  function openPanel(next: Panel) {
    setPanel(next);
    setQuery("");
    dialog.current?.showModal();
  }

  function closeNavigation() {
    setExpanded(false);
    setMobile(false);
  }

  const searchTerms = searchText(query.trim()).split(/\s+/).filter(Boolean);
  const productsToShow = products.filter((product) => {
    if (panel === "wishlist") return preferences.wishlist.includes(product.id);
    const category = collections.find(({ id }) => id === product.category)?.label ?? "";
    const details = product.variants.flatMap(({ metal, shape }) => [metal, shape]);
    const text = searchText([product.name, product.group, category, ...details].join(" "));
    return searchTerms.every(term => text.includes(term));
  });

  const icon = { size: 19, strokeWidth: 1.4 };
  return (
    <>
      <header className={compact ? "site-header site-header-compact" : "site-header"}>
        <div className="page-wrap nav-layout">
          <button type="button" className="icon-control mobile-menu" aria-label={mobile ? "Close menu" : "Open menu"}
            aria-expanded={mobile} aria-controls="site-nav" disabled={!ready} onClick={() => setMobile(!mobile)}>
            {mobile ? <X {...icon} /> : <Menu {...icon} />}
          </button>
          <nav className={`primary-nav${mobile ? " is-open" : ""}`} id="site-nav" aria-label="Main navigation"
            onKeyDown={(event) => {
              if (event.key === "Escape" && expanded) {
                setExpanded(false);
                collectionToggle.current?.focus();
              }
            }}>
            <div className="mega-wrap" onPointerEnter={(event) => {
              if (event.pointerType === "mouse" && matchMedia("(min-width: 1081px)").matches) setExpanded(true);
            }} onPointerLeave={(event) => {
              if (event.pointerType === "mouse" && matchMedia("(min-width: 1081px)").matches &&
                !event.currentTarget.contains(document.activeElement)) setExpanded(false);
            }} onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setExpanded(false);
            }}>
              <button type="button" ref={collectionToggle} aria-expanded={expanded} aria-controls="collections-menu" disabled={!ready}
                onClick={() => setExpanded(!expanded)}>Collections <ChevronDown size={12} aria-hidden="true" /></button>
              <div className="mega-menu" id="collections-menu" hidden={!expanded}>
                <p>Explore fine jewellery</p>
                {collections.map(({ id, label }) => <Link key={id} href={collectionPath(id, collections)} onClick={closeNavigation}>{label}</Link>)}
              </div>
            </div>
            <Link href="/diamonds" onClick={() => setMobile(false)}>Diamonds</Link>
            <Link href="/bespoke" onClick={() => setMobile(false)}>Bespoke</Link>
            <Link href="/about" onClick={() => setMobile(false)}>About Us</Link>
            <Link href="/trade" onClick={() => setMobile(false)}>Trade</Link>
          </nav>
          <Brand />
          <div className="nav-tools" aria-label="Store tools">
            <IconButton disabled={!ready} label="Search" onClick={() => openPanel("search")}><Search {...icon} /></IconButton>
            <IconButton disabled={!ready} label={`Wishlist${preferences.wishlist.length ? ` (${preferences.wishlist.length})` : ""}`}
              onClick={() => openPanel("wishlist")}><Heart {...icon} /></IconButton>
            <Link className="icon-control bag-link" href="/bag" aria-label={`Shopping bag${quantity ? ` (${quantity})` : ""}`}>
              <ShoppingBag {...icon} aria-hidden="true" />
              {quantity > 0 && <span className="bag-badge" aria-hidden="true">{quantity > 99 ? "99+" : quantity}</span>}
            </Link>
            <RegionControl iconOnly disabled={!ready} />
          </div>
        </div>
      </header>
      <dialog ref={dialog} className="store-dialog" aria-labelledby="dialog-title">
        <div className="dialog-top">
          <h2 id="dialog-title">{panelTitles[panel]}</h2>
          <IconButton label="Close dialog" onClick={() => dialog.current?.close()}><X {...icon} /></IconButton>
        </div>
        {panel === "search" && (
          <label className="dialog-field">Search jewellery
            <input type="search" placeholder="Try solitaire or earrings" value={query} onChange={(event) => setQuery(event.target.value)} />
          </label>
        )}
        <div className="dialog-results" aria-live="polite">
          {productsToShow.length ? productsToShow.map((product) => (
            <div className="dialog-product" key={product.id}>
              <Link href={productPath(product)} onClick={() => dialog.current?.close()}>{product.name}<small>{product.group}</small></Link>
              {panel === "wishlist" && <IconButton label={`Remove ${product.name} from wishlist`} onClick={() => toggleSaved(product.id)}><X size={17} strokeWidth={1.5} /></IconButton>}
            </div>
          )) : <p>{panel === "search" ? "No pieces match that search." : "Save a piece from the collection to find it here."}</p>}
        </div>
      </dialog>
    </>
  );
}
