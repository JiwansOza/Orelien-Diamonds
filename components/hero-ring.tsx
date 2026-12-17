"use client";

import { useEffect, useRef } from "react";

export function HeroRing() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    const parent = target?.parentElement;
    const section = parent?.closest("section");
    if (!target || !parent || !section || !("IntersectionObserver" in window)) return;
    const element = target;
    const stage = parent;
    const hero = section;

    const still = stage.querySelector("img");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    let started = false;
    let run = 0;
    let schedule = () => {};
    let dispose = () => {};

    function clearScene() {
      run++;
      started = false;
      dispose();
      dispose = () => {};
      schedule = () => {};
    }

    function syncMotion() {
      if (motion.matches || document.documentElement.dataset.storefrontMotion === "still") {
        if (started) clearScene();
        return;
      }
      if (!visible || started) return;
      started = true;
      const currentRun = ++run;

      async function prepare() {
        await still?.decode().catch(() => {});
        await new Promise<void>((resolve) => {
          if ("requestIdleCallback" in window) window.requestIdleCallback(() => resolve(), { timeout: 700 });
          else setTimeout(resolve, 0);
        });
        if (currentRun !== run) return;

        const context = element.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
        if (!context) return;

        const { createHeroRing } = await import("@/lib/hero-ring-scene");
        if (currentRun !== run || context.isContextLost()) return;
        const ring = createHeroRing(element, context);
        let frame: number | undefined;
        let lastWidth = 0;
        let lastHeight = 0;

        function draw() {
          frame = undefined;
          if (!visible) return;
          const width = stage.clientWidth;
          const height = stage.clientHeight;
          if (!width || !height) return;
          if (width !== lastWidth || height !== lastHeight) {
            ring.resize(width, height);
            lastWidth = width;
            lastHeight = height;
          }
          const bounds = hero.getBoundingClientRect();
          const progress = Math.max(0, Math.min(1, -bounds.top / Math.min(bounds.height * 0.7, 520)));
          ring.draw(progress);
          element.setAttribute("data-ready", "");
        }

        schedule = () => {
          if (visible && frame === undefined) frame = window.requestAnimationFrame(draw);
        };

        const resize = new ResizeObserver(schedule);
        resize.observe(stage);
        window.addEventListener("scroll", schedule, { passive: true });
        dispose = () => {
          if (frame !== undefined) window.cancelAnimationFrame(frame);
          window.removeEventListener("scroll", schedule);
          resize.disconnect();
          element.removeAttribute("data-ready");
          ring.dispose();
        };
        schedule();
      }

      void prepare().catch(() => { element.removeAttribute("data-ready"); });
    }

    function contextLost(event: Event) {
      event.preventDefault();
      clearScene();
    }

    const viewport = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      syncMotion();
      schedule();
    });
    viewport.observe(stage);
    element.addEventListener("webglcontextlost", contextLost);
    element.addEventListener("webglcontextrestored", syncMotion);
    motion.addEventListener("change", syncMotion);
    window.addEventListener("orelien:motion", syncMotion);

    return () => {
      clearScene();
      viewport.disconnect();
      motion.removeEventListener("change", syncMotion);
      window.removeEventListener("orelien:motion", syncMotion);
      element.removeEventListener("webglcontextlost", contextLost);
      element.removeEventListener("webglcontextrestored", syncMotion);
    };
  }, []);

  return <canvas className="ring-canvas" ref={canvas} aria-hidden="true" />;
}
