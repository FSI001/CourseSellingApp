"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

/**
 * Reveals sections marked `.reveal` as they enter the viewport, with a small
 * stagger between siblings. Content is visible without JavaScript; the
 * `js` class on <html> opts into the hidden-until-revealed state.
 *
 * A MutationObserver keeps watching because streamed server components can
 * arrive after this effect first runs; without it those sections would stay
 * hidden forever.
 */
export function RevealObserver() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const showAll = () => {
        for (const node of document.querySelectorAll<HTMLElement>(".reveal")) {
          node.classList.add("is-visible");
        }
      };
      showAll();
      const mutations = new MutationObserver(showAll);
      mutations.observe(document.body, { childList: true, subtree: true });
      return () => mutations.disconnect();
    }

    const seen = new WeakSet<Element>();

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -6% 0px" },
    );

    const register = () => {
      const nodes = document.querySelectorAll<HTMLElement>(".reveal");
      for (const node of nodes) {
        if (seen.has(node)) continue;
        seen.add(node);

        const siblings = Array.from(
          node.parentElement?.querySelectorAll<HTMLElement>(":scope > .reveal") ?? [],
        );
        const index = siblings.indexOf(node);
        node.style.setProperty("--reveal-delay", `${Math.max(0, index) * 70}ms`);
        observer.observe(node);
      }
    };

    register();
    const mutations = new MutationObserver(register);
    mutations.observe(document.body, { childList: true, subtree: true });

    return () => {
      mutations.disconnect();
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
