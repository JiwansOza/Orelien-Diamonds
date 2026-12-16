"use client";

import { useEffect, useRef } from "react";

export function HeroRing() {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const target = canvas.current;
    const parent = target?.parentElement;
    const section = parent?.closest("section");
    if (!target || !parent || !section) return;
    const element = target;
    const stage = parent;
    const hero = section;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let stop = () => {};
    let run = 0;

    function updateMotion() {
      const currentRun = ++run;
      stop();
      stop = () => {};
      if (motion.matches || document.documentElement.dataset.storefrontMotion === "still") return;

      const context = element.getContext("webgl2", { alpha: true, antialias: true, powerPreference: "low-power" });
      if (!context) return;

      void import("@/lib/hero-ring-scene").then(({ createHeroRing }) => {
        if (currentRun !== run || context.isContextLost()) return;
        const ring = createHeroRing(element, context);
        let frame: number | undefined;
        let lastWidth = 0;
        let lastHeight = 0;

        function draw() {
          frame = undefined;
          const bounds = hero.getBoundingClientRect();
          if (bounds.bottom <= 0 || bounds.top >= window.innerHeight) return;
          const width = stage.clientWidth;
          const height = stage.clientHeight;
          if (!width || !height) return;

          if (width !== lastWidth || height !== lastHeight) {
            ring.resize(width, height);
            lastWidth = width;
            lastHeight = height;
          }
          const progress = Math.max(0, Math.min(1, -bounds.top / Math.min(bounds.height * 0.7, 520)));
          ring.draw(progress);
          element.dataset.ready = "";
        }

        function schedule() {
          if (frame === undefined) frame = window.requestAnimationFrame(draw);
        }

        const resize = new ResizeObserver(schedule);
        resize.observe(stage);
        window.addEventListener("scroll", schedule, { passive: true });
        stop = () => {
          if (frame !== undefined) window.cancelAnimationFrame(frame);
          window.removeEventListener("scroll", schedule);
          resize.disconnect();
          delete element.dataset.ready;
          ring.dispose();
        };
        schedule();
      }).catch(() => { delete element.dataset.ready; });
    }

    function contextLost(event: Event) {
      event.preventDefault();
      run++;
      stop();
      stop = () => {};
    }

    element.addEventListener("webglcontextlost", contextLost);
    element.addEventListener("webglcontextrestored", updateMotion);
    motion.addEventListener("change", updateMotion);
    window.addEventListener("orelien:motion", updateMotion);
    updateMotion();
    return () => {
      run++;
      stop();
      motion.removeEventListener("change", updateMotion);
      window.removeEventListener("orelien:motion", updateMotion);
      element.removeEventListener("webglcontextlost", contextLost);
      element.removeEventListener("webglcontextrestored", updateMotion);
    };
  }, []);

  return <canvas className="ring-canvas" ref={canvas} aria-hidden="true" />;
}
