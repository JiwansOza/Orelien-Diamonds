"use client";

import { useEffect } from "react";

const revealSelector = "[data-reveal]:not([data-revealed])";

export function ScrollReveal() {
  useEffect(() => {
    const main = document.getElementById("main-content");
    if (!main || !("IntersectionObserver" in window)) return;

    const observer = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.setAttribute("data-revealed", "");
        observer.unobserve(entry.target);
      }
    }, { rootMargin: "0px 0px -6% 0px" });

    const mutations = new MutationObserver((records) => {
      for (const record of records) {
        for (const node of record.removedNodes) {
          if (!(node instanceof Element) || main.contains(node)) continue;
          observer.unobserve(node);
          node.querySelectorAll(revealSelector).forEach((element) => observer.unobserve(element));
        }
        for (const node of record.addedNodes) {
          if (!(node instanceof Element) || !main.contains(node)) continue;
          if (node.matches(revealSelector)) observer.observe(node);
          node.querySelectorAll(revealSelector).forEach((element) => observer.observe(element));
        }
      }
    });

    main.querySelectorAll(revealSelector).forEach((element) => observer.observe(element));
    mutations.observe(main, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mutations.disconnect();
    };
  }, []);

  return null;
}
