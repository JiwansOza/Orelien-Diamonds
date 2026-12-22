"use client";

import Image from "next/image";
import { Expand, X } from "lucide-react";
import { useId, useRef, useState, type TouchEvent } from "react";
import { isUploadedPhoto, type Product } from "@/lib/catalog";

const views = [{ id: "full", label: "Full product view" }, { id: "detail", label: "Close-up view" }] as const;

export function ProductGallery({ product }: { product: Product }) {
  const [view, setView] = useState<(typeof views)[number]["id"]>("full");
  const [selected, setSelected] = useState(0);
  const [enlarged, setEnlarged] = useState(false);
  const photos = product.photos ?? [];
  const photo = photos[selected] ?? { image: product.image, alt: product.alt };
  const photoView = photos.length ? "full" : view;
  const dialog = useRef<HTMLDialogElement>(null);
  const dialogTitle = useId();
  const swipeStart = useRef<{ x: number; y: number } | null>(null);

  function finishSwipe(event: TouchEvent<HTMLDivElement>) {
    const start = swipeStart.current;
    swipeStart.current = null;
    if (!start) return;
    const touch = event.changedTouches[0];
    if (!touch) return;
    const distance = touch.clientX - start.x;
    if (Math.abs(distance) < 42 || Math.abs(distance) <= Math.abs(touch.clientY - start.y)) return;

    const direction = distance < 0 ? 1 : -1;
    if (photos.length > 1) {
      setSelected((current) => Math.min(photos.length - 1, Math.max(0, current + direction)));
    } else if (photos.length === 0) {
      setView(direction === 1 ? "detail" : "full");
    }
  }

  return (
    <figure className={photos.length === 1 ? "detail-gallery" : "detail-gallery detail-gallery-with-views"}>
      <div className={`detail-photo photo-view-${photoView}`}
        onTouchStart={(event) => {
          const touch = event.touches[0];
          swipeStart.current = event.touches.length === 1 && touch ? { x: touch.clientX, y: touch.clientY } : null;
        }}
        onTouchCancel={() => { swipeStart.current = null; }}
        onTouchEnd={finishSwipe}>
        <Image src={photo.image} alt={photo.alt} unoptimized={isUploadedPhoto(photo.image)} fill loading="eager" fetchPriority={selected === 0 ? "high" : "auto"} sizes="(max-width: 780px) 92vw, 48vw" />
        <button type="button" className="icon-control gallery-zoom" aria-label="Enlarge product photo"
          onClick={() => {
            dialog.current?.showModal();
            setEnlarged(true);
          }}><Expand size={18} strokeWidth={1.5} aria-hidden="true" /></button>
      </div>
      {photos.length !== 1 && <div className="view-thumbnails" role="group" aria-label="Product photo views">
        {photos.length > 1 ? photos.map(({ image, alt }, index) => (
          <button type="button" key={image} aria-label={`Photo ${index + 1}: ${alt}`}
            aria-pressed={selected === index} onClick={() => setSelected(index)}>
            <Image src={image} alt="" fill loading="lazy" sizes="76px" unoptimized={isUploadedPhoto(image)} />
          </button>
        )) : views.map(({ id, label }) => (
          <button type="button" key={id} aria-label={label} aria-pressed={view === id} onClick={() => setView(id)}
            className={`photo-view-${id}`}>
            <Image src={product.image} alt="" fill loading="lazy" sizes="76px" unoptimized={isUploadedPhoto(product.image)} />
          </button>
        ))}
      </div>}
      {!isUploadedPhoto(photo.image) && <figcaption>Images illustrate the design. Appearance varies with the selected configuration.</figcaption>}
      <dialog className="gallery-dialog" ref={dialog} onClose={() => setEnlarged(false)} aria-labelledby={dialogTitle}>
        <div className="dialog-top">
          <h2 id={dialogTitle}>{product.name}</h2>
          <button type="button" className="icon-control" aria-label="Close photo" onClick={() => dialog.current?.close()}>
            <X size={20} strokeWidth={1.5} aria-hidden="true" />
          </button>
        </div>
        <div className={`gallery-dialog-photo photo-view-${photoView}`}>
          {enlarged && <Image src={photo.image} alt={photo.alt} unoptimized={isUploadedPhoto(photo.image)} fill loading="eager" sizes="(max-width: 690px) 92vw, 570px" />}
        </div>
      </dialog>
    </figure>
  );
}
