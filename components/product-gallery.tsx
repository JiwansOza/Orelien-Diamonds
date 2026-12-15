"use client";

import Image from "next/image";
import { Expand, X } from "lucide-react";
import { useId, useRef, useState } from "react";
import type { Product } from "@/lib/catalog";

const views = [{ id: "full", label: "Full product view" }, { id: "detail", label: "Close-up view" }] as const;

export function ProductGallery({ product }: { product: Product }) {
  const [view, setView] = useState<(typeof views)[number]["id"]>("full");
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();

  return (
    <figure className="detail-gallery">
      <div className={`detail-photo photo-view-${view}`}>
        <Image src={product.image} alt={product.alt} fill preload sizes="(max-width: 780px) 92vw, 48vw" />
        <button type="button" className="icon-control gallery-zoom" aria-label="Enlarge product photo"
          onClick={() => dialog.current?.showModal()}><Expand size={18} strokeWidth={1.5} aria-hidden="true" /></button>
      </div>
      <div className="view-thumbnails" role="group" aria-label="Product photo views">
        {views.map(({ id, label }) => (
          <button type="button" key={id} aria-label={label} aria-pressed={view === id} onClick={() => setView(id)}
            className={`photo-view-${id}`}>
            <Image src={product.image} alt="" fill sizes="76px" />
          </button>
        ))}
      </div>
      <figcaption>Concept photography. The selected configuration may differ from the image.</figcaption>
      <dialog className="gallery-dialog" ref={dialog} aria-labelledby={dialogTitle}>
        <div className="dialog-top">
          <h2 id={dialogTitle}>{product.name}</h2>
          <button type="button" className="icon-control" aria-label="Close photo" onClick={() => dialog.current?.close()}>
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div className={`gallery-dialog-photo photo-view-${view}`}>
          <Image src={product.image} alt={product.alt} fill sizes="(max-width: 690px) 92vw, 570px" />
        </div>
      </dialog>
    </figure>
  );
}
